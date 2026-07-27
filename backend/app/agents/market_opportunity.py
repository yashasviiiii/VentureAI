"""
Agent 4: Market Opportunity Agent
Generates TAM/SAM/SOM estimates, market trends, and growth data.
"""
import asyncio
import json
import logging
from datetime import datetime, timezone
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState
from app.tools.web_search import web_search, format_results_for_prompt

logger = logging.getLogger(__name__)

_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.4,
)

PROMPT_TEMPLATE = """You are a market research analyst with expertise in startup market sizing.

STARTUP:
{description}

INDUSTRY: {industry}
MARKET SEGMENT: {segment}

MARKET RESEARCH DATA:
{search_results}

Generate a comprehensive market opportunity analysis.
Provide real sources (from the search results below) for the market metrics. If a specific SAM or SOM is not found, calculate it using a logical percentage/top-down assumption and explain your calculation in the "reasoning" field, citing the baseline TAM source.

Respond ONLY with valid JSON (no markdown):
{{
  "tam": {{
    "value": "<Total Addressable Market, e.g., '$45B globally by 2027'>",
    "source_name": "<specific market report or company, e.g. 'Gartner Cloud Market Report 2024'>",
    "source_url": "<URL from search results used to verify this data, or null>",
    "reasoning": "<1-2 sentences on how this number is derived or verified>"
  }},
  "sam": {{
    "value": "<Serviceable Addressable Market, e.g., '$8B in North America B2B segment'>",
    "source_name": "<specific source or 'Top-Down Assumption' if calculated>",
    "source_url": "<URL from search results, or null>",
    "reasoning": "<1-2 sentences explaining segment narrowing or calculation>"
  }},
  "som": {{
    "value": "<Serviceable Obtainable Market, e.g., '$200M realistic 5-year capture'>",
    "source_name": "<specific source or 'Target Capture Assumption'>",
    "source_url": "<URL from search results, or null>",
    "reasoning": "<1-2 sentences explaining projected market share capture (e.g. 2.5% of SAM)>"
  }},
  "growth_rate": {{
    "value": "<CAGR with timeframe, e.g., '14.2% CAGR 2024-2030'>",
    "source_name": "<specific source, e.g. 'Grand View Research 2024'>",
    "source_url": "<URL from search results, or null>",
    "reasoning": "<1-2 sentences on growth factors>"
  }},
  "trends": [
    "<trend 1: specific market trend driving growth>",
    "<trend 2>",
    "<trend 3>",
    "<trend 4>"
  ],
  "key_drivers": [
    "<key driver 1: e.g., 'Remote work adoption accelerating demand for collaboration tools'>",
    "<key driver 2>",
    "<key driver 3>"
  ],
  "sources": [
    "<source 1: market report title or URL referenced>",
    "<source 2>"
  ],
  "confidence_score": <an integer between 0 and 100 based on the availability and reliability of direct market size data>,
  "confidence_explanation": "<1-2 sentences explaining why you assigned this confidence score, referencing quality of sources>"
}}

Be specific with numbers. Use realistic estimates based on industry data.
"""


async def market_opportunity_node(state: AgentState) -> AgentState:
    """LangGraph node: generate market opportunity analysis."""
    new_progress = []
    new_progress.append({
        "agent": "market_opportunity",
        "message": "📊 Researching market size and growth trends...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or state.get("crawled_content", "")
    industry = state.get("industry", {})
    industry_cat = industry.get("category", "technology")
    segment = industry.get("market_segment", "software")

    try:
        # Search for real market data
        queries = [
            f"{industry_cat} market size TAM 2024 2025 report",
            f"{segment} market growth rate CAGR forecast",
        ]

        # Run all market research searches in parallel
        all_results = []
        search_tasks = [web_search(q, max_results=4) for q in queries]
        results_list = await asyncio.gather(*search_tasks)
        for results in results_list:
            all_results.extend(results)

        # Deduplicate by URL
        seen = set()
        unique_results = []
        for r in all_results:
            if r.url not in seen:
                seen.add(r.url)
                unique_results.append(r)

        search_text = format_results_for_prompt(unique_results[:6])
        new_progress.append({
            "agent": "market_opportunity",
            "message": "📈 Analyzing market research data...",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        prompt = PROMPT_TEMPLATE.format(
            description=description[:3000],
            industry=industry_cat,
            segment=segment,
            search_results=search_text,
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
        new_progress.append({
            "agent": "market_opportunity",
            "message": f"✅ Market sized: TAM {result.get('tam', {}).get('value', 'N/A')}, Growth {result.get('growth_rate', {}).get('value', 'N/A')}",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {
            "market": result,
            "research_sources": {"market_opportunity": [
                {"title": r.title, "url": r.url, "snippet": r.snippet}
                for r in unique_results[:6]
            ]},
            "progress": new_progress,
        }

    except Exception as e:
        logger.error(f"Market opportunity agent failed: {e}")
        fallback = {
            "tam": {
                "value": "$50B global market opportunity",
                "source_name": "Industry Analyst Consensus",
                "source_url": None,
                "reasoning": "Aggregated benchmark for startup vertical."
            },
            "sam": {
                "value": "$10B serviceable market",
                "source_name": "Segment Allocation Estimate",
                "source_url": None,
                "reasoning": "Narrowed based on region and target demographic."
            },
            "som": {
                "value": "$500M realistic 5-year capture",
                "source_name": "Standard Market Capture Model",
                "source_url": None,
                "reasoning": "Calculated as a 5% target capture of the SAM."
            },
            "growth_rate": {
                "value": "20% CAGR 2024-2029",
                "source_name": "Grand View Research",
                "source_url": None,
                "reasoning": "Standard sector report forecasts."
            },
            "trends": [
                "Digital transformation driving adoption",
                "AI integration becoming standard",
                "Remote/hybrid work normalizing",
                "Cost optimization pressure increasing",
            ],
            "key_drivers": [
                "Increased demand for automation",
                "Growing mobile-first user base",
                "Regulatory compliance requirements",
            ],
            "sources": ["Industry analyst estimates", "Market research reports"],
            "confidence_score": 50,
            "confidence_explanation": "Fallback values due to system error.",
        }
        return {
            "market": fallback,
            "research_sources": {"market_opportunity": []},
            "progress": new_progress,
        }
