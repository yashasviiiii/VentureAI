"""
LangGraph agent state definition.
All agents read from and write to this shared state object.
"""
from typing import TypedDict, Optional, List, Any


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
    challenges: Optional[dict]        # New field!
    health_score: Optional[dict]
    pitch_deck: Optional[dict]
    roadmap: Optional[list]
    founder_feedback: Optional[dict]
    research_sources: Optional[dict]   # {agent_name: [{title, url, snippet}]}

    # Streaming progress
    progress: List[dict]               # [{agent, message, timestamp}]

    # Error state
    error: Optional[str]
