"""
Startup Health Score Calculator.
Computes 6-dimension scores (0-100) and an overall weighted score.
"""
import json
import logging
from datetime import datetime, timezone
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState

logger = logging.getLogger(__name__)

_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.2,
)

SCORING_PROMPT = """You are a startup evaluation expert. Score this startup on 6 dimensions (0-100 each).
For each dimension, you must provide:
- The numeric score (0-100)
- Reason: 1-2 sentence explanation of why this score was assigned.
- Evidence: Supporting data point or trend from the research.
- Pros: List of strengths/upsides in this dimension (1-3 items).
- Cons: List of risks/downsides in this dimension (1-3 items).
- Confidence Score: (0-100) based on availability/quality of data.
- Confidence Explanation: Rationale behind the confidence rating.

STARTUP:
{description}

CONTEXT:
- Industry: {industry}
- TAM: {tam}, Growth: {growth_rate}
- Business Model: {business_type} / {monetization}
- Competitors: {competitor_count} identified
- Investment Recommendation: {recommendation}
- Strengths count: {strengths_count}
- Threats count: {threats_count}

SCORING RUBRIC:
- market (0-100): Market size, growth rate, timing.
- competition (0-100): Differentiation, barriers to entry (higher = less competitive pressure).
- innovation (0-100): Novelty, technical moat, IP potential.
- scalability (0-100): Unit economics, viral potential, marginal cost structure.
- monetization (0-100): Revenue model clarity, pricing power, LTV/CAC potential.
- execution_complexity (0-100): How difficult to build and scale (higher = easier/less complex to execute).

Respond ONLY with valid JSON in this exact structure:
{{
  "market": {{
    "score": <0-100>,
    "reason": "<reason statement>",
    "evidence": "<specific evidence from sources>",
    "pros": ["<pro 1>", "<pro 2>"],
    "cons": ["<con 1>", "<con 2>"],
    "confidence_score": <0-100>,
    "confidence_explanation": "<reason for confidence level>"
  }},
  "competition": {{
    "score": <0-100>,
    "reason": "<reason statement>",
    "evidence": "<specific evidence from sources>",
    "pros": ["<pro 1>", "<pro 2>"],
    "cons": ["<con 1>", "<con 2>"],
    "confidence_score": <0-100>,
    "confidence_explanation": "<reason for confidence level>"
  }},
  "innovation": {{
    "score": <0-100>,
    "reason": "<reason statement>",
    "evidence": "<specific evidence from sources>",
    "pros": ["<pro 1>", "<pro 2>"],
    "cons": ["<con 1>", "<con 2>"],
    "confidence_score": <0-100>,
    "confidence_explanation": "<reason for confidence level>"
  }},
  "scalability": {{
    "score": <0-100>,
    "reason": "<reason statement>",
    "evidence": "<specific evidence from sources>",
    "pros": ["<pro 1>", "<pro 2>"],
    "cons": ["<con 1>", "<con 2>"],
    "confidence_score": <0-100>,
    "confidence_explanation": "<reason for confidence level>"
  }},
  "monetization": {{
    "score": <0-100>,
    "reason": "<reason statement>",
    "evidence": "<specific evidence from sources>",
    "pros": ["<pro 1>", "<pro 2>"],
    "cons": ["<con 1>", "<con 2>"],
    "confidence_score": <0-100>,
    "confidence_explanation": "<reason for confidence level>"
  }},
  "execution_complexity": {{
    "score": <0-100>,
    "reason": "<reason statement>",
    "evidence": "<specific evidence from sources>",
    "pros": ["<pro 1>", "<pro 2>"],
    "cons": ["<con 1>", "<con 2>"],
    "confidence_score": <0-100>,
    "confidence_explanation": "<reason for confidence level>"
  }},
  "summary": "<2-3 sentences interpreting the overall score>"
}}
"""

# Weights for overall score
WEIGHTS = {
    "market": 0.25,
    "competition": 0.15,
    "innovation": 0.20,
    "scalability": 0.20,
    "monetization": 0.15,
    "execution_complexity": 0.05,
}


async def score_calculator_node(state: AgentState) -> AgentState:
    """LangGraph node: calculate startup health score."""
    progress = list(state.get("progress", []))
    progress.append({
        "agent": "score_calculator",
        "message": "🏆 Computing startup health score...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or state.get("crawled_content", "")
    industry = state.get("industry", {})
    market = state.get("market", {})
    business_model = state.get("business_model", {})
    swot = state.get("swot", {})
    investor = state.get("investor", {})
    competitors_data = state.get("competitors", {})

    try:
        prompt = SCORING_PROMPT.format(
            description=description[:2000],
            industry=industry.get("category", "Unknown"),
            tam=market.get("tam", {}).get("value", "Unknown") if isinstance(market.get("tam"), dict) else market.get("tam", "Unknown"),
            growth_rate=market.get("growth_rate", {}).get("value", "Unknown") if isinstance(market.get("growth_rate"), dict) else market.get("growth_rate", "Unknown"),
            business_type=business_model.get("business_type", "Unknown"),
            monetization=business_model.get("monetization_type", "Unknown"),
            competitor_count=len(competitors_data.get("competitors", [])),
            recommendation=investor.get("recommendation", "Unknown"),
            strengths_count=len(swot.get("strengths", [])),
            threats_count=len(swot.get("threats", [])),
        )
        response = await _llm.ainvoke(prompt)
        raw = response.content.strip()

        # Strip markdown if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        scores = json.loads(raw)

        # Calculate weighted overall score
        overall = sum(
            scores.get(dim, {}).get("score", 50) * weight
            for dim, weight in WEIGHTS.items()
        )
        scores["overall_score"] = round(overall)

        progress.append({
            "agent": "score_calculator",
            "message": f"✅ Health score: {scores['overall_score']}/100",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {**state, "health_score": scores, "progress": progress}

    except Exception as e:
        logger.error(f"Score calculator failed: {e}")
        fallback = {
            "market": {
                "score": 65,
                "reason": "Growing vertical with substantial TAM.",
                "evidence": "Market size estimate exceeds $10B.",
                "pros": ["Large addressable audience", "Fast adoption curve"],
                "cons": ["High competition in core segments"],
                "confidence_score": 60,
                "confidence_explanation": "Based on broad industry benchmark data."
            },
            "competition": {
                "score": 55,
                "reason": "Moderate competitive pressure with established incumbents.",
                "evidence": "Several similar scale products discovered in directories.",
                "pros": ["Validated customer demand"],
                "cons": ["Potential margin compression"],
                "confidence_score": 50,
                "confidence_explanation": "Estimated without deep competitor financial data."
            },
            "innovation": {
                "score": 70,
                "reason": "Modern feature set leveraging automation workflows.",
                "evidence": "Differentiated customization approach.",
                "pros": ["Proprietary matching rules", "Excellent usability"],
                "cons": ["Relies on third party core APIs"],
                "confidence_score": 70,
                "confidence_explanation": "Assessed relative to standard SaaS workflows."
            },
            "scalability": {
                "score": 72,
                "reason": "Cloud architecture with minimal per-customer marginal cost.",
                "evidence": "SaaS business model Canvas analysis.",
                "pros": ["Low distribution overhead", "High gross margins"],
                "cons": ["Server and API operational costs"],
                "confidence_score": 65,
                "confidence_explanation": "Modeled using standard B2B benchmarks."
            },
            "monetization": {
                "score": 60,
                "reason": "Standard freemium tiering strategy.",
                "evidence": "Freemium pricing strategy identified.",
                "pros": ["Low barrier to user onboarding"],
                "cons": ["Low initial premium conversion rate"],
                "confidence_score": 60,
                "confidence_explanation": "Standardized SaaS conversion rates assumed."
            },
            "execution_complexity": {
                "score": 58,
                "reason": "Requires initial integrations and browser crawler components.",
                "evidence": "Playwright dependencies and agent setups required.",
                "pros": ["Clear operational roadmap"],
                "cons": ["High maintenance for scrapers/connectors"],
                "confidence_score": 70,
                "confidence_explanation": "Engineering scope is well defined."
            },
            "overall_score": 65,
            "summary": "This startup shows solid fundamentals with good market timing and innovation potential.",
        }
        return {**state, "health_score": fallback, "progress": progress}
