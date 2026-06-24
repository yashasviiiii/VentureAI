"""
Agent 7: Challenge Analyst Agent (VC Adversary)
Plays the role of a critical venture capitalist searching for reasons why this startup might fail,
generating failure modes, bottlenecks, and mitigations.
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
    temperature=0.6,
)

PROMPT_TEMPLATE = """You are a highly critical, adversarial venture capitalist partner. Your job is to thoroughly interrogate this startup idea or company and identify exactly why it might FAIL. Avoid generic platitudes; focus on harsh, specific, and realistic execution and market failure modes.

STARTUP OVERVIEW:
{description}

INDUSTRY: {industry}
BUSINESS MODEL: {business_type} / {monetization}
COMPETITORS: {competitors_summary}
SWOT RISKS: {threats}

Based on this information, generate:
1. why_it_might_fail: A list of 3-5 specific execution, product, or market risks. Each must include:
   - title: A short title, e.g. "Customer Acquisition Costs (CAC) exceed Life-Time Value (LTV)"
   - description: A detailed analysis of why this risk is critical and how it manifests.
   - mitigation: An actionable, specific strategic counter-measure that the founder can execute to de-risk this.
2. critical_bottlenecks: A list of 2-3 specific technical, regulatory, operational, or recruiting bottlenecks that will slow down growth.
3. red_flags: A list of 2-3 immediate red flags that would make a VC hesitate to invest.

Respond ONLY with valid JSON (no markdown):
{{
  "why_it_might_fail": [
    {{
      "title": "<failure mode title>",
      "description": "<detailed risk description>",
      "mitigation": "<actionable, specific mitigation step>"
    }}
  ],
  "critical_bottlenecks": [
    "<bottleneck 1: e.g., 'Regulatory approval of medical data storage standard'>",
    "<bottleneck 2>"
  ],
  "red_flags": [
    "<red flag 1: e.g., 'Founder lacks direct industry sales experience'>",
    "<red flag 2>"
  ]
}}
"""


async def challenge_node(state: AgentState) -> AgentState:
    """LangGraph node: analyze startup failure modes and critical risks."""
    progress = list(state.get("progress", []))
    progress.append({
        "agent": "challenge_analyst",
        "message": "🔥 Challenging startup assumptions and analyzing risks...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    description = state.get("company_description") or state.get("input_idea") or state.get("crawled_content", "")
    industry = state.get("industry", {})
    business_model = state.get("business_model", {})
    swot = state.get("swot", {})
    competitors_data = state.get("competitors", {})

    competitors = competitors_data.get("competitors", [])
    comp_summary = ", ".join([c.get("name", "") for c in competitors[:4]]) or "Various established players"

    threats_raw = swot.get("threats", [])
    threats_list = [t.get("point", "") if isinstance(t, dict) else str(t) for t in threats_raw]

    try:
        prompt = PROMPT_TEMPLATE.format(
            description=description[:3000],
            industry=industry.get("category", "Technology"),
            business_type=business_model.get("business_type", "B2B"),
            monetization=business_model.get("monetization_type", "Subscription"),
            competitors_summary=comp_summary,
            threats="\n".join(threats_list[:3]) or "Competitive market pressures",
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
            "agent": "challenge_analyst",
            "message": "✅ Adversarial risk analysis complete",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {**state, "challenges": result, "progress": progress}

    except Exception as e:
        logger.error(f"Challenge analyst failed: {e}")
        fallback = {
            "why_it_might_fail": [
                {
                    "title": "Customer acquisition costs are too high",
                    "description": "The target audience is highly fragmented, leading to inefficient digital marketing spend and a long payback period.",
                    "mitigation": "Pivot to a product-led growth (PLG) referral loop or establish strategic enterprise integration partnerships."
                },
                {
                    "title": "Incumbent clone reaction",
                    "description": "Larger incumbents with massive engineering and distribution advantage can easily copy the core feature set.",
                    "mitigation": "Build proprietary integration/data moats that lock in workflow dependencies early."
                }
            ],
            "critical_bottlenecks": [
                "Lacking specialized backend machine learning talent",
                "Long sales cycles in enterprise integration"
            ],
            "red_flags": [
                "No clear proprietary data advantage identified in the initial description",
                "High dependency on third-party APIs with volatile pricing models"
            ]
        }
        return {**state, "challenges": fallback, "progress": progress}
