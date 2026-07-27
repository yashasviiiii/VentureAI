"""
LangGraph agent state definition.
All agents read from and write to this shared state object.

PARALLEL EXECUTION RULES:
- Every node must return ONLY the keys it modifies (delta), not {**state, ...}
- `progress` uses operator.add: return only NEW events added by this node
- `research_sources` uses merge_dicts: parallel agents write to different sub-keys
"""
import operator
from typing import TypedDict, Optional, List, Any, Annotated


def _merge_dicts(a: Optional[dict], b: Optional[dict]) -> dict:
    """Reducer for research_sources: merges sub-keys from parallel agents."""
    return {**(a or {}), **(b or {})}


class AgentState(TypedDict):
    # Input
    mode: str                          # "url" | "idea"
    input_url: Optional[str]
    input_idea: Optional[str]
    startup_name: Optional[str]

    # Research layer
    crawled_content: Optional[str]     # Raw text from crawler
    company_description: Optional[str] # Synthesized description

    # Agent outputs (structured dicts — validated to schemas later)
    industry: Optional[dict]
    business_model: Optional[dict]
    competitors: Optional[dict]
    market: Optional[dict]
    swot: Optional[dict]
    investor: Optional[dict]
    challenges: Optional[dict]
    health_score: Optional[dict]
    pitch_deck: Optional[dict]
    roadmap: Optional[list]
    founder_feedback: Optional[dict]

    # Streaming progress — operator.add merges lists from parallel branches.
    # Each node must return ONLY its new events, not the full accumulated list.
    progress: Annotated[List[dict], operator.add]

    # Research sources — _merge_dicts merges sub-keys from parallel agents.
    # competitor_discovery writes ["competitor_discovery"], market writes ["market_opportunity"]
    research_sources: Annotated[Optional[dict], _merge_dicts]

    # Error state
    error: Optional[str]
