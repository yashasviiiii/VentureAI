// Shared TypeScript types for VentureLens AI frontend

export type AnalysisMode = "url" | "idea";

export interface IndustryResult {
  category: string;
  target_audience: string;
  market_segment: string;
  reasoning: string;
}

export interface BusinessModelResult {
  revenue_model: string;
  pricing_strategy: string;
  customer_acquisition: string;
  business_type: string;
  monetization_type: string;
  canvas: Record<string, string>;
}

export interface Competitor {
  name: string;
  description: string;
  pricing: string;
  market_reach: string;
  key_differentiator: string;
  website?: string;
  type: "direct" | "indirect" | "alternative";
}

export interface CompetitorResult {
  competitors: Competitor[];
  differentiation_summary: string;
}

export interface MarketResult {
  tam: string;
  sam: string;
  som: string;
  growth_rate: string;
  trends: string[];
  key_drivers: string[];
  sources: string[];
}

export interface SwotResult {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface InvestorResult {
  investment_thesis: string;
  market_potential: string;
  defensibility: string;
  growth_potential: string;
  major_risks: string[];
  exit_opportunities: string[];
  recommendation: "Strong Buy" | "Buy" | "Hold" | "Pass";
}

export interface HealthScore {
  market_score: number;
  competition_score: number;
  innovation_score: number;
  scalability_score: number;
  monetization_score: number;
  execution_complexity_score: number;
  overall_score: number;
  summary: string;
}

export interface PitchSlide {
  title: string;
  content: string;
  bullets: string[];
}

export interface PitchDeck {
  slides: PitchSlide[];
}

export interface RoadmapMilestone {
  phase: "30-day" | "90-day" | "1-year";
  title: string;
  tasks: string[];
}

export interface FounderFeedback {
  biggest_risk: string;
  biggest_opportunity: string;
  suggested_mvp: string;
  go_to_market: string;
  first_100_customers: string;
}

export interface AnalysisReport {
  id: string;
  mode: AnalysisMode;
  startup_name: string;
  industry: IndustryResult;
  business_model: BusinessModelResult;
  competitors: CompetitorResult;
  market: MarketResult;
  swot: SwotResult;
  investor: InvestorResult;
  health_score: HealthScore;
  pitch_deck: PitchDeck;
  roadmap: RoadmapMilestone[];
  founder_feedback: FounderFeedback;
  created_at: string;
}

export interface ProgressEvent {
  type: "progress" | "complete" | "error" | "ping";
  agent?: string;
  message?: string;
  data?: AnalysisReport;
}

export interface AnalyzeRequest {
  mode: AnalysisMode;
  url?: string;
  idea?: string;
  startup_name?: string;
}
