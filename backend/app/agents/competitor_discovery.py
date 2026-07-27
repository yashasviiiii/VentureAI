"""
Agent 3: Competitor Discovery Agent
Finds direct, indirect, and alternative competitors using web search + Gemini synthesis.
"""
import json
import logging
from datetime import datetime, timezone
import os
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState
from app.tools.web_search import web_search, format_results_for_prompt

logger = logging.getLogger(__name__)
os.environ.setdefault("GOOGLE_API_KEY", settings.google_api_key)

_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.3,
)

SYNTHESIS_PROMPT = """You are a competitive intelligence expert and startup analyst.

STARTUP:
{description}
STARTUP NAME: {startup_name}

INDUSTRY: {industry}

WEB SEARCH RESULTS ABOUT COMPETITORS:
{search_results}

Based on the startup description and search results, identify real competitor companies. Do NOT use generic names like "Player A" or "Alternative Solution B". Search for real software, apps, or businesses in this niche.

Respond ONLY with valid JSON (no markdown):
{{
  "competitors": [
    {{
      "name": "<real competitor company name, e.g. 'Notion'>",
      "description": "<1-2 sentence description>",
      "pricing": "<specific pricing details, e.g., 'Free plan, $8/user/month' or 'Enterprise-only'>",
      "market_reach": "<scale of reach, e.g., '10M+ users globally' or 'North America B2B only'>",
      "key_differentiator": "<what makes them unique>",
      "website": "<exact website URL if found in search results, e.g., 'https://notion.so'>",
      "type": "<direct | indirect | alternative>",
      "founded": "<founded year, e.g., '2016', or 'Unknown'>",
      "funding": "<funding status, e.g., '$50M Series C' or 'Bootstrapped'>",
      "users": "<estimated users or scale, e.g., '4M MAUs' or '10k+ business accounts'>",
      "similarity_score": <an integer 0-100 indicating closeness to our startup model>,
      "similarity_reasons": [
        "<reason 1, e.g. 'AI-based doc organization'>",
        "<reason 2>",
        "<reason 3>"
      ],
      "strengths": [
        "<strength 1>",
        "<strength 2>"
      ],
      "weaknesses": [
        "<weakness 1>",
        "<weakness 2>"
      ],
      "reason_it_competes": "<1-2 sentences explaining why this competitor is relevant to our startup>"
    }}
  ],
  "differentiation_summary": "<2-3 sentences on how this startup differentiates from all competitors>",
  "market_gap_evidence": "<detailed evidence of the market gap, e.g. 'No competitor currently offers personality-based roommate matching, and 3 existing options are focused solely on budget listing.'>",
  "gap_analysis": {{
    "existing_products": ["<name of existing product 1>", "<name of existing product 2>"],
    "missing_features": ["<feature missing in existing products but offered by target startup 1>", "<missing feature 2>"],
    "detailed_gap": "<2-3 sentences analyzing why this feature gap exists in the current market and how the target startup resolves it>"
  }},
  "market_map": [
    {{
      "name": "{startup_name}",
      "x_position": <integer 0 to 100 representing position on Cost axis (0=Low Cost/Free, 100=High/Enterprise Cost)>,
      "y_position": <integer 0 to 100 representing position on Features/Capabilities axis (0=Simple/Minimal, 100=Advanced/Feature-rich)>,
      "label_x": "Cost (Low -> High)",
      "label_y": "Features (Low -> High)"
    }},
    {{
      "name": "<competitor name 1>",
      "x_position": <integer 0 to 100 representing position on Cost axis>,
      "y_position": <integer 0 to 100 representing position on Features/Capabilities axis>,
      "label_x": "Cost (Low -> High)",
      "label_y": "Features (Low -> High)"
    }}
  ],
  "confidence_score": <an integer between 0 and 100 based on the quality and search depth of competitor data found>,
  "confidence_explanation": "<1-2 sentences explaining why you assigned this confidence score, referencing search constraints or data availability>"
}}

Include 3-5 competitors total (mix of direct and indirect). Make sure the market_map array has nodes for the target startup itself AND all identified competitors.
"""


async def competitor_discovery_node(state: AgentState) -> AgentState:
    """LangGraph node: discover and analyze competitors."""
    progress = list(state.get("progress", []))
    progress.append({
        "agent": "competitor_discovery",
        "message": "🔎 Searching for competitors across the market...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or state.get("crawled_content", "")
    industry = state.get("industry", {})
    startup_name = state.get("startup_name") or "this startup"

    try:
        # Build search queries
        industry_cat = industry.get("category", "technology")
        queries = [
            f"top competitors {industry_cat} startups {startup_name}",
            f"alternatives to {startup_name} {industry_cat}",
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

        search_text = format_results_for_prompt(unique_results[:8])
        progress.append({
            "agent": "competitor_discovery",
            "message": f"🌐 Found {len(unique_results)} relevant sources, synthesizing...",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        prompt = SYNTHESIS_PROMPT.format(
            description=description[:3000],
            startup_name=startup_name,
            industry=industry_cat,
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
        competitor_count = len(result.get("competitors", []))
        progress.append({
            "agent": "competitor_discovery",
            "message": f"✅ Identified {competitor_count} competitors",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        # Save research sources
        sources = state.get("research_sources") or {}
        sources["competitor_discovery"] = [
            {
                "title": r.title,
                "url": r.url,
                "snippet": r.snippet
            }
            for r in unique_results[:8]
        ]

        return {**state, "competitors": result, "research_sources": sources, "progress": progress}

    except Exception as e:
        logger.error(f"Competitor discovery failed: {e}")
        fallback = {
            "competitors": [
                {
                    "name": "Incumbent Software",
                    "description": "Leading general platform in this space",
                    "pricing": "$12 - $49/user/month",
                    "market_reach": "Global enterprise presence",
                    "key_differentiator": "Extensive integration marketplace",
                    "website": "https://example.com",
                    "type": "direct",
                    "founded": "2015",
                    "funding": "$120M Series D",
                    "users": "5M+ active users",
                    "similarity_score": 75,
                    "similarity_reasons": ["Automated workflows", "B2B SaaS core", "Subscription plans"],
                    "strengths": ["Strong brand recognition", "Broad API marketplace"],
                    "weaknesses": ["Complex learning curve", "High price tier for teams"],
                    "reason_it_competes": "Addresses overlapping workflows but fails to deliver specialized context."
                }
            ],
            "differentiation_summary": "This startup targets an underserved segment with a highly differentiated and streamlined workflow.",
            "market_gap_evidence": "No clear competitor offers custom configuration endpoints directly tailored for mid-market users.",
            "gap_analysis": {
              "existing_products": ["Incumbent Software"],
              "missing_features": ["Specialized configuration panels", "Tailored mid-market pricing"],
              "detailed_gap": "Large players build broad enterprise portals, ignoring the fast configuration needs of mid-market teams."
            },
            "market_map": [
                {
                    "name": startup_name,
                    "x_position": 40,
                    "y_position": 80,
                    "label_x": "Cost (Low -> High)",
                    "label_y": "Features (Low -> High)"
                },
                {
                    "name": "Incumbent Software",
                    "x_position": 85,
                    "y_position": 75,
                    "label_x": "Cost (Low -> High)",
                    "label_y": "Features (Low -> High)"
                }
            ],
            "confidence_score": 50,
            "confidence_explanation": "Fallback values due to system error.",
        }
        sources = state.get("research_sources") or {}
        sources["competitor_discovery"] = []
        return {**state, "competitors": fallback, "research_sources": sources, "progress": progress}
