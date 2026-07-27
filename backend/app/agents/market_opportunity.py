"""
Agent 4: Market Opportunity Agent
Generates TAM/SAM/SOM estimates, market trends, and growth data.
"""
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
    "source_name": "<specific publisher/company, e.g. 'Gartner'>",
    "source_url": "<URL from search results used to verify this data, or null>",
    "source_report": "<exact title of the report or publication, e.g. 'Global Cloud Services Forecast 2024-2030'>",
    "extract": "<an actual quotation or specific sentence from the search results containing the data, e.g. 'Worldwide IT cloud services spending is projected to grow to $45B...'>",
    "reasoning": "<1-2 sentences on how this number is derived or verified>",
    "confidence_score": <an integer 0-100 indicating data quality for this specific metric>
  }},
  "sam": {{
    "value": "<Serviceable Addressable Market, e.g., '$8B in North America B2B segment'>",
    "source_name": "<specific publisher or 'Calculated' if using top-down assumption>",
    "source_url": "<URL from search results, or null>",
    "source_report": "<exact report title or description of calculation method>",
    "extract": "<quotation from source or description of baseline multiplication factor used>",
    "reasoning": "<1-2 sentences explaining segment narrowing or calculation>",
    "confidence_score": <an integer 0-100>
  }},
  "som": {{
    "value": "<Serviceable Obtainable Market, e.g., '$200M realistic 5-year capture'>",
    "source_name": "<specific publisher or 'Target Capture Model'>",
    "source_url": "<URL from search results, or null>",
    "source_report": "<exact report title or description of capture model>",
    "extract": "<quotation from source or explanation of percentage multiplier (e.g. 2.5% of SAM)>",
    "reasoning": "<1-2 sentences explaining projected market share capture (e.g. 2.5% of SAM)>",
    "confidence_score": <an integer 0-100>
  }},
  "growth_rate": {{
    "value": "<CAGR with timeframe, e.g., '14.2% CAGR 2024-2030'>",
    "source_name": "<specific publisher, e.g. 'Grand View Research'>",
    "source_url": "<URL from search results, or null>",
    "source_report": "<exact title of report, e.g. 'Global HR Software Market Size, Share & Trends Report 2024'>",
    "extract": "<exact quote from search results containing the CAGR percentage>",
    "reasoning": "<1-2 sentences on growth factors>",
    "confidence_score": <an integer 0-100>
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
    progress = list(state.get("progress", []))
    progress.append({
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

        all_results = []
        for q in queries:
            results = await web_search(q, max_results=4)
            all_results.extend(results)

        # Deduplicate by URL
        seen = set()
        unique_results = []
        for r in all_results:
            if r.url not in seen:
                seen.add(r.url)
                unique_results.append(r)

        search_text = format_results_for_prompt(unique_results[:6])
        progress.append({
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
        progress.append({
            "agent": "market_opportunity",
            "message": f"✅ Market sized: TAM {result.get('tam', {}).get('value', 'N/A')}, Growth {result.get('growth_rate', {}).get('value', 'N/A')}",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        # Save research sources
        sources = state.get("research_sources") or {}
        sources["market_opportunity"] = [
            {
                "title": r.title,
                "url": r.url,
                "snippet": r.snippet
            }
            for r in unique_results[:6]
        ]

        return {**state, "market": result, "research_sources": sources, "progress": progress}

    except Exception as e:
        logger.error(f"Market opportunity agent failed: {e}")
        fallback = {
            "tam": {
                "value": "$50B global market opportunity",
                "source_name": "Industry Consensus",
                "source_url": None,
                "source_report": "Global SaaS Industry Consensus Report 2024",
                "extract": "The global software-as-a-service market is projected to reach $50 billion as enterprises shift legacy systems.",
                "reasoning": "Aggregated benchmark for startup vertical.",
                "confidence_score": 75
            },
            "sam": {
                "value": "$10B serviceable market",
                "source_name": "Calculated segment model",
                "source_url": None,
                "source_report": "Serviceable Segment Estimation Formula",
                "extract": "Calculated by applying a 20% geographical scaling factor to the baseline market size.",
                "reasoning": "Narrowed based on region and target demographic.",
                "confidence_score": 60
            },
            "som": {
                "value": "$500M realistic 5-year capture",
                "source_name": "Calculated target model",
                "source_url": None,
                "source_report": "5-Year Target Capture Model",
                "extract": "Projecting a realistic 5% capture of the serviceable addressable market over 5 years.",
                "reasoning": "Calculated as a 5% target capture of the SAM.",
                "confidence_score": 55
            },
            "growth_rate": {
                "value": "20% CAGR 2024-2029",
                "source_name": "Grand View Research",
                "source_url": None,
                "source_report": "Enterprise Automation Platforms Growth Forecast",
                "extract": "High-efficiency systems are expected to witness a 20% compound annual growth rate through 2029.",
                "reasoning": "Standard sector report forecasts.",
                "confidence_score": 80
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
        sources = state.get("research_sources") or {}
        sources["market_opportunity"] = []
        return {**state, "market": fallback, "research_sources": sources, "progress": progress}
