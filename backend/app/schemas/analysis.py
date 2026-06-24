from pydantic import BaseModel, HttpUrl, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── Request Schemas ─────────────────────────────────────────────────────────

class AnalyzeRequest(BaseModel):
    mode: str  # "url" | "idea"
    url: Optional[str] = None
    idea: Optional[str] = None
    startup_name: Optional[str] = None

    @field_validator("mode")
    @classmethod
    def validate_mode(cls, v):
        if v not in ("url", "idea"):
            raise ValueError("mode must be 'url' or 'idea'")
        return v


# ─── Sub-result Schemas ───────────────────────────────────────────────────────

class CitedValue(BaseModel):
    value: str
    source_name: str
    source_url: Optional[str] = None
    reasoning: Optional[str] = None


class IndustryResult(BaseModel):
    category: str
    target_audience: str
    market_segment: str
    reasoning: str
    confidence_score: int
    confidence_explanation: str


class BusinessModelResult(BaseModel):
    revenue_model: str
    pricing_strategy: str
    customer_acquisition: str
    business_type: str  # B2B | B2C | B2B2C
    monetization_type: str  # Subscription | Freemium | Marketplace | etc.
    canvas: Dict[str, str]
    confidence_score: int
    confidence_explanation: str


class Competitor(BaseModel):
    name: str
    description: str
    pricing: str
    market_reach: str
    key_differentiator: str
    website: Optional[str] = None
    type: str  # direct | indirect | alternative


class MarketMapNode(BaseModel):
    name: str
    x_position: int  # 0 to 100 representing position on x-axis (e.g. Cost: Low to High)
    y_position: int  # 0 to 100 representing position on y-axis (e.g. Features: Low to High)
    label_x: str     # e.g. "Cost (Low -> High)"
    label_y: str     # e.g. "Features (Low -> High)"


class CompetitorResult(BaseModel):
    competitors: List[Competitor]
    differentiation_summary: str
    market_gap_evidence: str
    market_map: List[MarketMapNode]
    confidence_score: int
    confidence_explanation: str


class MarketResult(BaseModel):
    tam: CitedValue
    sam: CitedValue
    som: CitedValue
    growth_rate: CitedValue
    trends: List[str]
    key_drivers: List[str]
    sources: List[str]
    confidence_score: int
    confidence_explanation: str


class SwotItem(BaseModel):
    point: str
    evidence: str


class SwotResult(BaseModel):
    strengths: List[SwotItem]
    weaknesses: List[SwotItem]
    opportunities: List[SwotItem]
    threats: List[SwotItem]
    confidence_score: int
    confidence_explanation: str


class DebateMessage(BaseModel):
    role: str  # "Bull Investor" | "Bear Investor"
    message: str


class InvestorResult(BaseModel):
    investment_thesis: str
    market_potential: str
    defensibility: str
    growth_potential: str
    major_risks: List[str]
    exit_opportunities: List[str]
    recommendation: str  # Strong Buy | Buy | Hold | Pass
    bull_case: str
    bear_case: str
    debate_transcript: List[DebateMessage]
    confidence_score: int
    confidence_explanation: str


class ScoreDetail(BaseModel):
    score: int
    reason: str
    evidence: str
    pros: List[str]
    cons: List[str]
    confidence_score: int
    confidence_explanation: str


class HealthScore(BaseModel):
    market: ScoreDetail
    competition: ScoreDetail
    innovation: ScoreDetail
    scalability: ScoreDetail
    monetization: ScoreDetail
    execution_complexity: ScoreDetail
    overall_score: int
    summary: str


class PitchSlide(BaseModel):
    title: str
    content: str
    bullets: List[str] = []


class PitchDeck(BaseModel):
    slides: List[PitchSlide]


class RoadmapMilestone(BaseModel):
    phase: str  # "30-day" | "90-day" | "1-year"
    title: str
    tasks: List[str]


class FounderFeedback(BaseModel):
    biggest_risk: str
    biggest_opportunity: str
    suggested_mvp: str
    go_to_market: str
    first_100_customers: str


class FailureMode(BaseModel):
    title: str
    description: str
    mitigation: str


class StartupChallenges(BaseModel):
    why_it_might_fail: List[FailureMode]
    critical_bottlenecks: List[str]
    red_flags: List[str]


# ─── Final Report ─────────────────────────────────────────────────────────────

class AnalysisReport(BaseModel):
    id: str
    mode: str
    startup_name: Optional[str]
    industry: IndustryResult
    business_model: BusinessModelResult
    competitors: CompetitorResult
    market: MarketResult
    swot: SwotResult
    investor: InvestorResult
    health_score: HealthScore
    pitch_deck: PitchDeck
    roadmap: List[RoadmapMilestone]
    founder_feedback: FounderFeedback
    challenges: StartupChallenges
    created_at: datetime



# ─── API Responses ────────────────────────────────────────────────────────────

class AnalyzeResponse(BaseModel):
    id: str
    status: str
    message: str


class ProgressEvent(BaseModel):
    type: str  # "progress" | "complete" | "error"
    agent: Optional[str] = None
    message: Optional[str] = None
    data: Optional[Dict[str, Any]] = None
