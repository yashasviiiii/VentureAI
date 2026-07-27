"""
Agent 1: Industry Classifier
Determines the startup's industry vertical, target audience, and market segment.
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
    temperature=0.3,
)

INDUSTRY_CATEGORIES = [
    "SaaS", "FinTech", "HealthTech", "EdTech", "AI/ML",
    "Marketplace", "Consumer App", "Enterprise Software",
    "E-Commerce", "CleanTech", "BioTech", "PropTech",
    "LegalTech", "HRTech", "FoodTech", "AgriTech", "Other"
]

PROMPT_TEMPLATE = """You are an expert startup analyst and industry classifier.

Analyze the following startup information and classify it precisely.

STARTUP INFORMATION:
{description}

Respond ONLY with a valid JSON object in this exact format (no markdown, no extra text):
{{
  "category": "<one of: {categories}>",
  "target_audience": "<specific description of who this serves, e.g., 'SMB marketing teams', 'college students aged 18-24'>",
  "market_segment": "<specific market segment, e.g., 'B2B productivity software for remote teams'>",
  "reasoning": "<2-3 sentences explaining your classification>",
  "confidence_score": <an integer between 0 and 100 based on the depth/detail of startup information provided>,
  "confidence_explanation": "<1-2 sentences explaining why you assigned this confidence score, referencing specific details present or missing in the source text>"
}}
"""


async def industry_classifier_node(state: AgentState) -> AgentState:
    """LangGraph node: classify startup industry."""
    new_progress = []
    new_progress.append({
        "agent": "industry_classifier",
        "message": "🔍 Classifying industry and market segment...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or ""
    if not description:
        new_progress.append({"agent": "industry_classifier", "message": "⚠️ No description available, using URL data",
                             "timestamp": datetime.now(timezone.utc).isoformat()})
        description = state.get("crawled_content", "")[:3000]

    try:
        prompt = PROMPT_TEMPLATE.format(
            description=description[:4000],
            categories=", ".join(INDUSTRY_CATEGORIES),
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
            "agent": "industry_classifier",
            "message": f"✅ Industry identified: {result.get('category', 'Unknown')}",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {"industry": result, "progress": new_progress}

    except Exception as e:
        logger.error(f"Industry classifier failed: {e}")
        fallback = {
            "category": "SaaS",
            "target_audience": "General business users",
            "market_segment": "Software services",
            "reasoning": "Classification could not be completed automatically.",
            "confidence_score": 50,
            "confidence_explanation": "Fallback values due to system error.",
        }
        return {"industry": fallback, "progress": new_progress, "error": str(e)}
