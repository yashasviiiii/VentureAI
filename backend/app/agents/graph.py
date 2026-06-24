"""
LangGraph multi-agent pipeline orchestration.
Defines the full agent graph for startup analysis.
Compatible with langgraph>=1.0 and langchain-google-genai>=4.0
"""
import logging
from datetime import datetime, timezone
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END
from app.agents.state import AgentState
from app.agents.industry_classifier import industry_classifier_node
from app.agents.business_model import business_model_node
from app.agents.competitor_discovery import competitor_discovery_node
from app.agents.market_opportunity import market_opportunity_node
from app.agents.swot import swot_node
from app.agents.investor import investor_node
from app.agents.challenge_analyst import challenge_node
from app.services.score_calculator import score_calculator_node
from app.services.report_generator import report_generator_node
from app.tools.crawler import crawl_url
from app.tools.extractor import extract_from_text
from app.config import settings

logger = logging.getLogger(__name__)

_llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.3,
)


async def crawl_node(state: AgentState) -> AgentState:
    """Crawl the provided URL and extract content."""
    progress = list(state.get("progress", []))
    url = state.get("input_url", "")

    progress.append({
        "agent": "crawler",
        "message": f"🌐 Crawling {url}...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    try:
        result = await crawl_url(url)

        if result.success:
            content_parts = [
                f"Website: {url}",
                f"Title: {result.title}",
                f"Description: {result.description}",
                f"Navigation: {', '.join(result.nav_links[:10])}",
                f"Headings: {', '.join(result.headings[:10])}",
                f"\nMain Content:\n{extract_from_text(result.main_text)}",
            ]
            crawled_content = "\n".join(content_parts)

            synthesis_prompt = f"""Based on this website content, write a clear 3-paragraph company description
suitable for business analysis. Cover: what they do, who they serve, and their value proposition.

WEBSITE CONTENT:
{crawled_content[:3000]}

Write only the description, no headers or labels."""

            desc_response = await _llm.ainvoke(synthesis_prompt)
            company_description = desc_response.content.strip()

            progress.append({
                "agent": "crawler",
                "message": f"✅ Successfully crawled and analyzed {result.title or url}",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            })

            return {
                **state,
                "crawled_content": crawled_content,
                "company_description": company_description,
                "startup_name": state.get("startup_name") or result.title.split("|")[0].strip(),
                "progress": progress,
            }
        else:
            progress.append({
                "agent": "crawler",
                "message": f"⚠️ Crawl failed: {result.error}. Proceeding with URL only.",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            })
            return {
                **state,
                "crawled_content": f"URL: {url} (crawl failed: {result.error})",
                "company_description": f"Company at {url}",
                "progress": progress,
            }
    except Exception as e:
        logger.error(f"Crawl node failed: {e}")
        return {
            **state,
            "crawled_content": f"URL: {url}",
            "company_description": f"Company at {url}",
            "progress": progress,
            "error": str(e),
        }


async def prepare_idea_node(state: AgentState) -> AgentState:
    """Prepare and enrich the startup idea description."""
    progress = list(state.get("progress", []))
    idea = state.get("input_idea", "")
    name = state.get("startup_name")

    progress.append({
        "agent": "idea_prep",
        "message": "💡 Processing startup idea...",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    enrichment_prompt = f"""You are a startup analyst. A founder has described their startup idea below.
Write a clear, detailed 3-paragraph business description that expands on the idea, covering:
1. What the product/service does and how it works
2. Who the target customers are and what problem is solved
3. The core value proposition and potential business model

STARTUP IDEA:
Name: {name or 'Not specified'}
Description: {idea}

Write only the expanded description."""

    try:
        response = await _llm.ainvoke(enrichment_prompt)
        enriched = response.content.strip()

        progress.append({
            "agent": "idea_prep",
            "message": "✅ Idea analysis ready, starting agent pipeline...",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

        return {
            **state,
            "company_description": enriched,
            "progress": progress,
        }
    except Exception as e:
        logger.error(f"Idea prep failed: {e}")
        return {**state, "company_description": idea, "progress": progress}


def route_by_mode(state: AgentState) -> str:
    """Route to crawler or idea prep based on input mode."""
    return "crawl" if state.get("mode") == "url" else "prepare_idea"


def build_graph() -> StateGraph:
    """Build and compile the LangGraph agent pipeline.
    Compatible with LangGraph >= 1.0 (uses START node for conditional entry).
    """
    graph = StateGraph(AgentState)

    # Add all nodes
    graph.add_node("crawl", crawl_node)
    graph.add_node("prepare_idea", prepare_idea_node)
    graph.add_node("industry_classifier", industry_classifier_node)
    graph.add_node("business_model", business_model_node)
    graph.add_node("competitor_discovery", competitor_discovery_node)
    graph.add_node("market_opportunity", market_opportunity_node)
    graph.add_node("swot", swot_node)
    graph.add_node("investor", investor_node)
    graph.add_node("challenge_analyst", challenge_node)
    graph.add_node("score_calculator", score_calculator_node)
    graph.add_node("report_generator", report_generator_node)

    # LangGraph 1.x: use add_conditional_edges from START instead of
    # the removed set_conditional_entry_point()
    graph.add_conditional_edges(
        START,
        route_by_mode,
        {
            "crawl": "crawl",
            "prepare_idea": "prepare_idea",
        }
    )

    # Linear pipeline after routing
    graph.add_edge("crawl", "industry_classifier")
    graph.add_edge("prepare_idea", "industry_classifier")
    graph.add_edge("industry_classifier", "business_model")
    graph.add_edge("business_model", "competitor_discovery")
    graph.add_edge("competitor_discovery", "market_opportunity")
    graph.add_edge("market_opportunity", "swot")
    graph.add_edge("swot", "investor")
    graph.add_edge("investor", "challenge_analyst")
    graph.add_edge("challenge_analyst", "score_calculator")
    graph.add_edge("score_calculator", "report_generator")
    graph.add_edge("report_generator", END)

    return graph.compile()


# Singleton compiled graph
_compiled_graph = None


def get_graph():
    global _compiled_graph
    if _compiled_graph is None:
        _compiled_graph = build_graph()
    return _compiled_graph
