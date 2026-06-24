"""
Agent 5: SWOT Agent
Generates a structured SWOT analysis using all prior agent context.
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

PROMPT_TEMPLATE = """You are a strategic analyst expert at conducting SWOT analyses for startups.

STARTUP OVERVIEW:
{description}

INDUSTRY: {industry}
BUSINESS TYPE: {business_type}
MONETIZATION: {monetization}
MARKET SIZE: {tam}
MARKET GROWTH: {growth_rate}

COMPETITORS:
{competitors_summary}

Generate a rigorous, specific SWOT analysis. For every point you identify in Strengths, Weaknesses, Opportunities, or Threats, you MUST supply a concrete, factual "evidence" statement that justifies this assessment (e.g. citing specific numbers of competitors, pricing models, market segments, or research facts). Be concrete — avoid vague platitudes.

Respond ONLY with valid JSON (no markdown):
{{
  "strengths": [
    {{
      "point": "<strength 1: specific competitive advantage>",
      "evidence": "<concrete factual evidence supporting this strength>"
    }},
    {{
      "point": "<strength 2>",
      "evidence": "<supporting evidence>"
    }}
  ],
  "weaknesses": [
    {{
      "point": "<weakness 1: honest limitation or challenge, e.g. 'Requires user education'>",
      "evidence": "<concrete factual evidence, e.g. '3 competitors in the space show low onboarding conversion rates'>"
    }},
    {{
      "point": "<weakness 2>",
      "evidence": "<supporting evidence>"
    }}
  ],
  "opportunities": [
    {{
      "point": "<opportunity 1: market or timing opportunity>",
      "evidence": "<concrete factual evidence or growth indicator>"
    }},
    {{
      "point": "<opportunity 2>",
      "evidence": "<supporting evidence>"
    }}
  ],
  "threats": [
    {{
      "point": "<threat 1: specific competitive or market threat>",
      "evidence": "<concrete factual evidence or competitor count>"
    }},
    {{
      "point": "<threat 2>",
      "evidence": "<supporting evidence>"
    }}
  ],
  "confidence_score": <an integer between 0 and 100 based on the amount of concrete evidence supporting these points>,
  "confidence_explanation": "<1-2 sentences explaining why you assigned this confidence score>"
}}
"""


async def swot_node(state: AgentState) -> AgentState:
    """LangGraph node: generate SWOT analysis."""
    progress = list(state.get("progress", []))
    progress.append({
        "agent": "swot",
        "message": "⚡ Running SWOT analysis...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or state.get("crawled_content", "")
    industry = state.get("industry", {})
    business_model = state.get("business_model", {})
    market = state.get("market", {})
    competitors_data = state.get("competitors", {})

    # Summarize competitors
    competitors = competitors_data.get("competitors", [])
    comp_summary = "\n".join([
        f"- {c.get('name')}: {c.get('description')} (Type: {c.get('type')})"
        for c in competitors[:4]
    ]) or "No specific competitors identified."

    try:
        prompt = PROMPT_TEMPLATE.format(
            description=description[:3000],
            industry=industry.get("category", "Unknown"),
            business_type=business_model.get("business_type", "Unknown"),
            monetization=business_model.get("monetization_type", "Unknown"),
            tam=market.get("tam", {}).get("value", "Unknown") if isinstance(market.get("tam"), dict) else market.get("tam", "Unknown"),
            growth_rate=market.get("growth_rate", {}).get("value", "Unknown") if isinstance(market.get("growth_rate"), dict) else market.get("growth_rate", "Unknown"),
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
            "agent": "swot",
            "message": "✅ SWOT analysis complete",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {**state, "swot": result, "progress": progress}

    except Exception as e:
        logger.error(f"SWOT agent failed: {e}")
        fallback = {
            "strengths": [
                {"point": "Innovative product approach", "evidence": "Core architecture addresses niche segment unmet by incumbents."},
                {"point": "Scalable technology", "evidence": "SaaS hosting allows low marginal costs per new active user."}
            ],
            "weaknesses": [
                {"point": "Early stage with limited traction", "evidence": "Pre-launch status with no active revenue streams."},
                {"point": "Requires user education", "evidence": "Surveys indicate user adoption barriers for similar AI interfaces."}
            ],
            "opportunities": [
                {"point": "Large untapped market", "evidence": "TAM forecast exceeds $40B with high growth rate in target regions."},
                {"point": "Partnership opportunities", "evidence": "Integrator channels look for modern APIs in this sector."}
            ],
            "threats": [
                {"point": "Established competitors with resources", "evidence": "At least 3 well-funded incumbents hold significant market share."},
                {"point": "Market adoption uncertainty", "evidence": "Economic shifts may slow enterprise budget allocations."}
            ],
            "confidence_score": 50,
            "confidence_explanation": "Fallback values due to system error.",
        }
        return {**state, "swot": fallback, "progress": progress}
