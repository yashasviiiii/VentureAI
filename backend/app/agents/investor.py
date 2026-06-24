"""
Agent 6: Investor Agent
Generates investment thesis, defensibility analysis, exit opportunities, and VC-style memo.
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
    temperature=0.4,
)

PROMPT_TEMPLATE = """You are a senior venture capital partner with 20 years of experience evaluating startups.

Write an investor memo and compile a debate transcript for this startup.

STARTUP:
{description}

INDUSTRY: {industry}
BUSINESS MODEL: {business_type} / {monetization}
MARKET: TAM {tam}, Growth {growth_rate}
KEY STRENGTHS: {strengths}
KEY RISKS: {threats}
COMPETITORS: {competitors_summary}

You must output:
1. investment_thesis, market_potential, defensibility, and growth_potential.
2. bull_case: Summary of why this is a massive home run if things go right.
3. bear_case: Summary of why this might fail or remain a small lifestyle business.
4. debate_transcript: A simulated dialogue (4-6 messages back-and-forth) between "Bull Investor" (optimistic partner arguing for investment) and "Bear Investor" (skeptical partner raising critical concerns about margins, barriers, or scaling).
5. recommendation: "Strong Buy", "Buy", "Hold", or "Pass".

Respond ONLY with valid JSON (no markdown):
{{
  "investment_thesis": "<3-4 sentence VC investment thesis explaining WHY this is compelling now>",
  "market_potential": "<assessment of market potential with specific numbers>",
  "defensibility": "<assessment of moats: network effects, IP, switching costs, data advantages, etc.>",
  "growth_potential": "<assessment of growth levers and scale potential>",
  "major_risks": [
    "<risk 1: most critical execution or market risk>",
    "<risk 2>",
    "<risk 3>"
  ],
  "exit_opportunities": [
    "<exit 1: potential acquirer and why they would acquire>",
    "<exit 2>",
    "<exit 3: IPO scenario if applicable>"
  ],
  "recommendation": "<Strong Buy | Buy | Hold | Pass>",
  "bull_case": "<Detailed summary of the optimistic investment rationale>",
  "bear_case": "<Detailed summary of the pessimistic risk factors>",
  "debate_transcript": [
    {{
      "role": "Bull Investor",
      "message": "<Bull argument, e.g., 'This has a highly differentiated matching engine with direct user interest.'>"
    }},
    {{
      "role": "Bear Investor",
      "message": "<Bear counter-argument, e.g., 'Yes, but the entry barrier is extremely low and network effects will take years to build. What stops copycats?'"
    }}
    // Add 2-4 more messages representing a sharp back-and-forth debate on CAC, moat, and scaling
  ],
  "confidence_score": <an integer between 0 and 100 based on availability of company fundamentals and market proof points>,
  "confidence_explanation": "<1-2 sentences explaining why you assigned this confidence score>"
}}
"""


async def investor_node(state: AgentState) -> AgentState:
    """LangGraph node: generate investor analysis and memo."""
    progress = list(state.get("progress", []))
    progress.append({
        "agent": "investor",
        "message": "💰 Writing investor analysis and thesis...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or state.get("crawled_content", "")
    industry = state.get("industry", {})
    business_model = state.get("business_model", {})
    market = state.get("market", {})
    swot = state.get("swot", {})
    competitors_data = state.get("competitors", {})

    competitors = competitors_data.get("competitors", [])
    comp_summary = ", ".join([c.get("name", "") for c in competitors[:4]]) or "Various established players"

    # Extract text from SwotItem objects if swot exists
    strengths_raw = swot.get("strengths", [])
    strengths_list = [s.get("point", "") if isinstance(s, dict) else str(s) for s in strengths_raw]
    threats_raw = swot.get("threats", [])
    threats_list = [t.get("point", "") if isinstance(t, dict) else str(t) for t in threats_raw]

    try:
        prompt = PROMPT_TEMPLATE.format(
            description=description[:3000],
            industry=industry.get("category", "Technology"),
            business_type=business_model.get("business_type", "B2B"),
            monetization=business_model.get("monetization_type", "Subscription"),
            tam=market.get("tam", {}).get("value", "Large market") if isinstance(market.get("tam"), dict) else market.get("tam", "Large market"),
            growth_rate=market.get("growth_rate", {}).get("value", "Growing") if isinstance(market.get("growth_rate"), dict) else market.get("growth_rate", "Growing"),
            strengths="\n".join(strengths_list[:3]) or "Strong product vision",
            threats="\n".join(threats_list[:3]) or "Competitive market",
            competitors_summary=comp_summary,
        )
        response = await _llm.ainvoke(prompt)
        raw = response.content.strip()

        # Strip markdown if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        result = json.loads(raw)
        progress.append({
            "agent": "investor",
            "message": f"✅ Investor memo complete — Recommendation: {result.get('recommendation', 'N/A')}",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {**state, "investor": result, "progress": progress}

    except Exception as e:
        logger.error(f"Investor agent failed: {e}")
        fallback = {
            "investment_thesis": "This startup addresses a real market need with a scalable business model.",
            "market_potential": "Significant market opportunity in a growing sector.",
            "defensibility": "Network effects and data advantages could create meaningful moats over time.",
            "growth_potential": "Strong product-led growth potential with viral coefficients.",
            "major_risks": ["Market adoption pace", "Competitive response", "Execution risk"],
            "exit_opportunities": ["Strategic acquisition by market leaders", "PE roll-up", "IPO at scale"],
            "recommendation": "Hold",
            "bull_case": "High product demand and scaling architecture could capture market leadership quickly.",
            "bear_case": "Incumbents may release copycat features and squeeze margins.",
            "debate_transcript": [
                {"role": "Bull Investor", "message": "This is a scalable B2B opportunity targeting a massive pain point."},
                {"role": "Bear Investor", "message": "The switching cost is low. Why won't enterprises stick to their current vendors?"},
                {"role": "Bull Investor", "message": "Because our custom automation cuts implementation time by 80%."}
            ],
            "confidence_score": 50,
            "confidence_explanation": "Fallback values due to system error.",
        }
        return {**state, "investor": fallback, "progress": progress}
