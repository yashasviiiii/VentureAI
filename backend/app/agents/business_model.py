"""
Agent 2: Business Model Agent
Generates a Business Model Canvas for the startup.
"""
import json
import logging
from datetime import datetime, timezone
import os
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState

logger = logging.getLogger(__name__)
os.environ.setdefault("GOOGLE_API_KEY", settings.google_api_key)

_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.4,
)

PROMPT_TEMPLATE = """You are an expert business model analyst and startup advisor.

Analyze this startup and generate a comprehensive Business Model Canvas.

STARTUP INFORMATION:
{description}

INDUSTRY: {industry}
TARGET AUDIENCE: {audience}

Respond ONLY with a valid JSON object (no markdown, no extra text):
{{
  "revenue_model": "<primary revenue model: subscription, transaction fees, advertising, licensing, etc.>",
  "pricing_strategy": "<specific pricing tiers and strategy, e.g., 'Freemium with $29/mo Pro plan'>",
  "customer_acquisition": "<primary CAC channels: SEO, paid ads, sales team, virality, partnerships, etc.>",
  "business_type": "<B2B | B2C | B2B2C | Marketplace>",
  "monetization_type": "<Subscription | Freemium | Marketplace | Usage-based | Advertising | One-time | Hybrid>",
  "canvas": {{
    "value_proposition": "<core value delivered to customers>",
    "customer_segments": "<who are the customers>",
    "channels": "<how you reach customers>",
    "customer_relationships": "<how you maintain relationships>",
    "key_activities": "<core activities to deliver value>",
    "key_resources": "<critical assets needed>",
    "key_partners": "<strategic partners>",
    "cost_structure": "<major cost drivers>",
    "revenue_streams": "<how money is made>"
  }},
  "confidence_score": <an integer between 0 and 100 based on the clarity of monetization indicators in the input info>,
  "confidence_explanation": "<1-2 sentences explaining why you assigned this confidence score, pointing out specific details or missing clarity>"
}}
"""


async def business_model_node(state: AgentState) -> AgentState:
    """LangGraph node: generate business model canvas."""
    progress = list(state.get("progress", []))
    progress.append({
        "agent": "business_model",
        "message": "💼 Analyzing business model and revenue strategy...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or state.get("crawled_content", "")
    industry = state.get("industry", {})

    try:
        prompt = PROMPT_TEMPLATE.format(
            description=description[:4000],
            industry=industry.get("category", "Unknown"),
            audience=industry.get("target_audience", "General users"),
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
            "agent": "business_model",
            "message": f"✅ Business model: {result.get('monetization_type', 'Unknown')} / {result.get('business_type', '')}",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {**state, "business_model": result, "progress": progress}

    except Exception as e:
        logger.error(f"Business model agent failed: {e}")
        fallback = {
            "revenue_model": "Subscription-based SaaS",
            "pricing_strategy": "Freemium with paid tiers",
            "customer_acquisition": "Content marketing and SEO",
            "business_type": "B2B",
            "monetization_type": "Subscription",
            "canvas": {
                "value_proposition": "Core product value",
                "customer_segments": "Target customers",
                "channels": "Direct sales and online",
                "customer_relationships": "Self-service with support",
                "key_activities": "Product development",
                "key_resources": "Engineering team",
                "key_partners": "Cloud providers",
                "cost_structure": "Engineering and infrastructure",
                "revenue_streams": "Monthly subscriptions",
            },
            "confidence_score": 50,
            "confidence_explanation": "Fallback values due to system error.",
        }
        return {**state, "business_model": fallback, "progress": progress}
