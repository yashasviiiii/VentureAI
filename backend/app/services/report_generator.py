"""
Report Generator.
Assembles all agent outputs into a Pitch Deck, Roadmap, and Founder Feedback.
Uses Gemini to generate the creative content sections.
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
    temperature=0.5,
)

PITCH_DECK_PROMPT = """You are a startup pitch deck expert. Create a compelling pitch deck outline.

STARTUP:
{description}
NAME: {name}
INDUSTRY: {industry}
MARKET: TAM {tam}, Growth {growth_rate}
BUSINESS MODEL: {business_type} / {monetization}
INVESTMENT THESIS: {thesis}

Generate 7 pitch deck slides. Respond ONLY with valid JSON (no markdown):
{{
  "slides": [
    {{
      "title": "Problem",
      "content": "<compelling 1-2 sentence problem statement>",
      "bullets": ["<specific pain point 1>", "<specific pain point 2>", "<market gap>"]
    }},
    {{
      "title": "Solution",
      "content": "<your unique solution in 1-2 sentences>",
      "bullets": ["<key feature 1>", "<key feature 2>", "<key differentiator>"]
    }},
    {{
      "title": "Market Opportunity",
      "content": "<market size narrative>",
      "bullets": ["TAM: {tam}", "SAM: {sam}", "Growth: {growth_rate}"]
    }},
    {{
      "title": "Business Model",
      "content": "<how you make money>",
      "bullets": ["<revenue stream 1>", "<pricing>", "<unit economics insight>"]
    }},
    {{
      "title": "Competition",
      "content": "<competitive positioning statement>",
      "bullets": ["<differentiation 1>", "<differentiation 2>", "<unfair advantage>"]
    }},
    {{
      "title": "Traction & Milestones",
      "content": "<realistic early traction narrative for pre-launch>",
      "bullets": ["<milestone 1>", "<milestone 2>", "<next milestone>"]
    }},
    {{
      "title": "Financial Outlook",
      "content": "<financial narrative and ask>",
      "bullets": ["<Year 1 target>", "<Year 3 target>", "<Funding ask and use>"]
    }}
  ]
}}
"""

ROADMAP_PROMPT = """You are a startup execution expert. Create a realistic execution roadmap.

STARTUP: {description}
INDUSTRY: {industry}
MVP SUGGESTION: {suggested_mvp}

Generate a 3-phase roadmap. Respond ONLY with valid JSON (no markdown):
{{
  "roadmap": [
    {{
      "phase": "30-day",
      "title": "Foundation & Validation",
      "tasks": ["<task 1>", "<task 2>", "<task 3>", "<task 4>", "<task 5>"]
    }},
    {{
      "phase": "90-day",
      "title": "Build & Launch",
      "tasks": ["<task 1>", "<task 2>", "<task 3>", "<task 4>", "<task 5>"]
    }},
    {{
      "phase": "1-year",
      "title": "Scale & Grow",
      "tasks": ["<task 1>", "<task 2>", "<task 3>", "<task 4>", "<task 5>"]
    }}
  ]
}}
"""

FOUNDER_FEEDBACK_PROMPT = """You are a world-class startup advisor (like YC partner).

Give frank, actionable founder advice for this startup.

STARTUP: {description}
INDUSTRY: {industry}
BIGGEST WEAKNESS: {weakness}
BIGGEST OPPORTUNITY: {opportunity}

Respond ONLY with valid JSON (no markdown):
{{
  "biggest_risk": "<single most critical risk they face right now>",
  "biggest_opportunity": "<single best opportunity they should exploit immediately>",
  "suggested_mvp": "<specific, concrete MVP description — what to build first in 4-6 weeks>",
  "go_to_market": "<specific GTM strategy with concrete first steps>",
  "first_100_customers": "<exact playbook to get first 100 customers>"
}}
"""


async def generate_pitch_deck(state: AgentState) -> dict:
    description = state.get("company_description") or state.get("input_idea") or ""
    industry = state.get("industry", {})
    market = state.get("market", {})
    business_model = state.get("business_model", {})
    investor = state.get("investor", {})

    def _m(field): return field.get("value", str(field)) if isinstance(field, dict) else str(field)

    prompt = PITCH_DECK_PROMPT.format(
        description=description[:2000],
        name=state.get("startup_name") or "the startup",
        industry=industry.get("category", "Technology"),
        tam=_m(market.get("tam", "Large market")),
        sam=_m(market.get("sam", "Serviceable market")),
        growth_rate=_m(market.get("growth_rate", "Fast growing")),
        business_type=business_model.get("business_type", "B2B"),
        monetization=business_model.get("monetization_type", "Subscription"),
        thesis=investor.get("investment_thesis", "Strong market opportunity")[:500],
    )

    response = await _llm.ainvoke(prompt)
    raw = response.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


async def generate_roadmap(state: AgentState, suggested_mvp: str) -> dict:
    description = state.get("company_description") or state.get("input_idea") or ""
    industry = state.get("industry", {})

    prompt = ROADMAP_PROMPT.format(
        description=description[:2000],
        industry=industry.get("category", "Technology"),
        suggested_mvp=suggested_mvp,
    )

    response = await _llm.ainvoke(prompt)
    raw = response.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


async def generate_founder_feedback(state: AgentState) -> dict:
    description = state.get("company_description") or state.get("input_idea") or ""
    industry = state.get("industry", {})
    swot = state.get("swot", {})

    weaknesses = swot.get("weaknesses", [""])
    opportunities = swot.get("opportunities", [""])

    prompt = FOUNDER_FEEDBACK_PROMPT.format(
        description=description[:2000],
        industry=industry.get("category", "Technology"),
        weakness=weaknesses[0] if weaknesses else "Unknown",
        opportunity=opportunities[0] if opportunities else "Unknown",
    )

    response = await _llm.ainvoke(prompt)
    raw = response.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


async def report_generator_node(state: AgentState) -> AgentState:
    """LangGraph node: generate pitch deck, roadmap, and founder feedback."""
    progress = list(state.get("progress", []))
    progress.append({
        "agent": "report_generator",
        "message": "📝 Generating pitch deck and founder roadmap...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    try:
        # Generate founder feedback first (needed for roadmap MVP)
        founder_feedback = await generate_founder_feedback(state)
        suggested_mvp = founder_feedback.get("suggested_mvp", "Core product MVP")

        # Generate pitch deck and roadmap in parallel
        import asyncio
        pitch_deck, roadmap_data = await asyncio.gather(
            generate_pitch_deck(state),
            generate_roadmap(state, suggested_mvp),
        )

        roadmap = roadmap_data.get("roadmap", [])

        progress.append({
            "agent": "report_generator",
            "message": "✅ Report generation complete — all sections ready",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {
            **state,
            "pitch_deck": pitch_deck,
            "roadmap": roadmap,
            "founder_feedback": founder_feedback,
            "progress": progress,
        }

    except Exception as e:
        logger.error(f"Report generator failed: {e}")
        fallback_deck = {
            "slides": [
                {"title": "Problem", "content": "A real problem exists in this market.", "bullets": []},
                {"title": "Solution", "content": "Our platform solves this uniquely.", "bullets": []},
                {"title": "Market", "content": "Large addressable market.", "bullets": []},
                {"title": "Business Model", "content": "Subscription revenue model.", "bullets": []},
                {"title": "Competition", "content": "We differentiate through innovation.", "bullets": []},
                {"title": "Traction", "content": "Early validation and momentum.", "bullets": []},
                {"title": "Financial Outlook", "content": "Path to profitability.", "bullets": []},
            ]
        }
        fallback_feedback = {
            "biggest_risk": "Market adoption speed",
            "biggest_opportunity": "First mover advantage in key segment",
            "suggested_mvp": "Build core feature set serving top 20% of use cases",
            "go_to_market": "Content marketing + direct outreach to early adopters",
            "first_100_customers": "Personal outreach to 500 prospects, target 20% conversion",
        }
        fallback_roadmap = [
            {"phase": "30-day", "title": "Foundation", "tasks": ["Define ICP", "Build MVP", "Recruit beta users", "Set up analytics", "Create landing page"]},
            {"phase": "90-day", "title": "Launch", "tasks": ["Public launch", "100 users", "First revenue", "Iterate on feedback", "Build content engine"]},
            {"phase": "1-year", "title": "Scale", "tasks": ["1000 customers", "Raise seed round", "Hire team", "Expand features", "International expansion"]},
        ]
        return {
            **state,
            "pitch_deck": fallback_deck,
            "roadmap": fallback_roadmap,
            "founder_feedback": fallback_feedback,
            "progress": progress,
        }
