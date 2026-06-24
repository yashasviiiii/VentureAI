"""
Web search tool with Tavily primary and DuckDuckGo fallback.
Returns a list of ranked search result snippets.
"""
import asyncio
import logging
from dataclasses import dataclass
from typing import Optional
from app.config import settings

logger = logging.getLogger(__name__)


@dataclass
class SearchResult:
    title: str
    url: str
    snippet: str
    score: float = 0.0


async def web_search(query: str, max_results: int = 5) -> list[SearchResult]:
    """
    Search the web for a query.
    Primary: Tavily API
    Fallback: DuckDuckGo (no API key required)
    """
    if settings.tavily_api_key:
        try:
            return await _tavily_search(query, max_results)
        except Exception as e:
            logger.warning(f"Tavily search failed: {e}. Falling back to DuckDuckGo.")

    return await _duckduckgo_search(query, max_results)


async def _tavily_search(query: str, max_results: int) -> list[SearchResult]:
    """Search using Tavily API."""
    from tavily import TavilyClient

    client = TavilyClient(api_key=settings.tavily_api_key)

    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None,
        lambda: client.search(
            query=query,
            max_results=max_results,
            search_depth="advanced",
            include_answer=False,
        )
    )

    results = []
    for r in response.get("results", []):
        results.append(SearchResult(
            title=r.get("title", ""),
            url=r.get("url", ""),
            snippet=r.get("content", "")[:500],
            score=r.get("score", 0.0),
        ))
    return results


async def _duckduckgo_search(query: str, max_results: int) -> list[SearchResult]:
    """Fallback search using DuckDuckGo."""
    try:
        from duckduckgo_search import DDGS
        loop = asyncio.get_event_loop()

        def _search():
            with DDGS() as ddgs:
                return list(ddgs.text(query, max_results=max_results))

        raw = await loop.run_in_executor(None, _search)
        return [
            SearchResult(
                title=r.get("title", ""),
                url=r.get("href", ""),
                snippet=r.get("body", "")[:500],
            )
            for r in raw
        ]
    except Exception as e:
        logger.error(f"DuckDuckGo search also failed: {e}")
        return []


def format_results_for_prompt(results: list[SearchResult]) -> str:
    """Format search results into a clean string for LLM context."""
    if not results:
        return "No search results found."

    lines = []
    for i, r in enumerate(results, 1):
        lines.append(f"{i}. **{r.title}**")
        lines.append(f"   URL: {r.url}")
        lines.append(f"   {r.snippet}")
        lines.append("")
    return "\n".join(lines)
