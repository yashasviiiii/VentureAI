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
  founded?: string;
  funding?: string;
  users?: string;
  similarity_score?: number;
  similarity_reasons?: string[];
  strengths?: string[];
  weaknesses?: string[];
  reason_it_competes?: string;
}

export interface MarketMapNode {
  name: string;
  x_position: number;
  y_position: number;
  label_x: string;
  label_y: string;
}

export interface GapAnalysis {
  existing_products: string[];
  missing_features: string[];
  detailed_gap: string;
}

export interface CompetitorResult {
  competitors: Competitor[];
  differentiation_summary: string;
  market_gap_evidence?: string;
  market_map?: MarketMapNode[];
  confidence_score?: number;
  confidence_explanation?: string;
  gap_analysis?: GapAnalysis;
}

export interface MarketMetric {
  value: string;
  source_name?: string;
  source_url?: string | null;
  source_report?: string;
  extract?: string;
  reasoning?: string;
  confidence_score?: number;
}

export interface MarketResult {
  tam: MarketMetric | string;
  sam: MarketMetric | string;
  som: MarketMetric | string;
  growth_rate: MarketMetric | string;
  trends: string[];
  key_drivers: string[];
  sources: string[];
  confidence_score?: number;
  confidence_explanation?: string;
}

export interface SwotResult {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface ChallengeFailureMode {
  title: string;
  description: string;
  mitigation: string;
}

export interface ChallengesResult {
  why_it_might_fail: ChallengeFailureMode[];
  critical_bottlenecks: string[];
  red_flags: string[];
}

export interface DebateMessage {
  role: "Bull Investor" | "Bear Investor";
  message: string;
}

export interface InvestorResult {
  investment_thesis: string;
  market_potential: string;
  defensibility: string;
  growth_potential: string;
  major_risks: string[];
  exit_opportunities: string[];
  recommendation: "Strong Buy" | "Buy" | "Hold" | "Pass";
  bull_case?: string;
  bear_case?: string;
  debate_transcript?: DebateMessage[];
  confidence_score?: number;
  confidence_explanation?: string;
}

export interface HealthDimension {
  score: number;
  reason: string;
  evidence: string;
  pros?: string[];
  cons?: string[];
  confidence_score?: number;
  confidence_explanation?: string;
}

export interface HealthScore {
  market_score?: number;
  competition_score?: number;
  innovation_score?: number;
  scalability_score?: number;
  monetization_score?: number;
  execution_complexity_score?: number;

  market?: HealthDimension;
  competition?: HealthDimension;
  innovation?: HealthDimension;
  scalability?: HealthDimension;
  monetization?: HealthDimension;
  execution_complexity?: HealthDimension;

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
  challenges?: ChallengesResult;
  health_score: HealthScore;
  pitch_deck: PitchDeck;
  roadmap: RoadmapMilestone[];
  founder_feedback: FounderFeedback;
  research_sources?: Record<string, any[]>;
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
