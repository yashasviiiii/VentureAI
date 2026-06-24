"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAnalysis } from "@/hooks/useAnalysis";
import ScoreCard from "@/components/ScoreCard";
import SwotGrid from "@/components/SwotGrid";
import CompetitorMatrix from "@/components/CompetitorMatrix";
import PitchDeck from "@/components/PitchDeck";
import RoadmapTimeline from "@/components/RoadmapTimeline";
import InvestorMemo from "@/components/InvestorMemo";
import FounderFeedback from "@/components/FounderFeedback";
import AnalysisProgress from "@/components/AnalysisProgress";

type TabType = "summary" | "business" | "market" | "swot" | "investor" | "founder" | "pitch";

export default function AnalysisPage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id || null;

  const { status, progress, report, error } = useAnalysis(id);
  const [activeTab, setActiveTab] = useState<TabType>("summary");

  // Handle go back action
  const handleGoBack = () => {
    router.push("/");
  };

  if (status === "idle" || status === "streaming") {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 16px",
        zIndex: 1,
        position: "relative"
      }}>
        <div className="glass-card" style={{
          width: "100%",
          maxWidth: "600px",
          padding: "40px",
          display: "flex",
          flexDirection: "column",
          gap: "24px"
        }}>
          <div style={{ textAlign: "center" }}>
            <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px", fontFamily: "'Space Grotesk', sans-serif" }}>
              Analysing Startup Viability
            </h2>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
              Please wait. Specialized AI agents are researching markets, crawlers, competitor websites, and calculating viability index.
            </p>
          </div>
          <AnalysisProgress progress={progress} />
        </div>
      </div>
    );
  }

  if (status === "error" || error) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 1,
        position: "relative"
      }}>
        <div className="glass-card" style={{
          width: "100%",
          maxWidth: "500px",
          padding: "40px",
          textAlign: "center"
        }}>
          <span style={{ fontSize: "48px", display: "block", marginBottom: "16px" }}>⚠️</span>
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "12px" }}>
            Analysis Failed
          </h2>
          <p style={{ fontSize: "14px", color: "#fb7185", marginBottom: "24px", lineHeight: "1.5" }}>
            {error || "An unexpected error occurred during the multi-agent execution."}
          </p>
          <button className="btn-primary" onClick={handleGoBack}>
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1,
        position: "relative"
      }}>
        <div style={{ fontSize: "16px", color: "var(--text-secondary)" }}>Loading report details...</div>
      </div>
    );
  }

  const canvas = report.business_model?.canvas || {};

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "24px 16px 80px 16px",
      zIndex: 1,
      position: "relative"
    }}>
      {/* Header bar */}
      <header style={{
        width: "100%",
        maxWidth: "1200px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        paddingBottom: "24px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
        marginBottom: "32px",
        flexWrap: "wrap",
        gap: "16px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button className="btn-ghost" onClick={handleGoBack} style={{ padding: "8px 12px" }}>
            ← Back
          </button>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <h1 style={{ fontSize: "24px", fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif" }}>
                {report.startup_name}
              </h1>
              <span className={`badge ${report.mode === "url" ? "badge-blue" : "badge-purple"}`} style={{ fontSize: "10px" }}>
                {report.mode === "url" ? "🌐 Website Crawler Mode" : "💡 Idea Analysis Mode"}
              </span>
              <span className="badge badge-emerald" style={{ fontSize: "10px" }}>
                {report.industry?.category || "Technology"}
              </span>
            </div>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
              Analyzed on {new Date(report.created_at).toLocaleDateString()} at {new Date(report.created_at).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </header>

      {/* Navigation tabs */}
      <div style={{
        width: "100%",
        maxWidth: "1200px",
        display: "flex",
        background: "rgba(0, 0, 0, 0.2)",
        borderRadius: "12px",
        padding: "4px",
        gap: "4px",
        border: "1px solid var(--border)",
        marginBottom: "32px",
        overflowX: "auto"
      }}>
        {[
          { key: "summary", label: "📊 Overview", icon: "📊" },
          { key: "business", label: "💼 Business Canvas", icon: "💼" },
          { key: "market", label: "📈 Market & Competitors", icon: "📈" },
          { key: "swot", label: "⚡ SWOT", icon: "⚡" },
          { key: "investor", label: "💰 Investment Memo", icon: "💰" },
          { key: "founder", label: "🛠️ Founder Blueprint", icon: "🛠️" },
          { key: "pitch", label: "🎴 Pitch Deck", icon: "🎴" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as TabType)}
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "13px",
              transition: "all 0.2s",
              background: activeTab === tab.key ? "var(--gradient-primary)" : "transparent",
              color: activeTab === tab.key ? "white" : "var(--text-muted)",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main Tab Contents */}
      <div style={{ width: "100%", maxWidth: "1200px" }} className="animate-fade-in">
        
        {/* Tab 1: Summary / Executive Overview */}
        {activeTab === "summary" && (
          <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.3fr", gap: "24px" }} className="grid-2">
            <ScoreCard score={report.health_score} />
            
            <div className="glass-card" style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <p className="section-label" style={{ marginBottom: "8px" }}>Industry Segmentation</p>
                <h2 style={{ fontSize: "22px", fontWeight: 700 }}>Market Classification</h2>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }} className="grid-2">
                  <div style={{ padding: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)", borderRadius: "10px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Industry Vertical</span>
                    <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--accent-blue)", marginTop: "4px" }}>
                      {report.industry?.category || "N/A"}
                    </p>
                  </div>
                  <div style={{ padding: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)", borderRadius: "10px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Target Segment</span>
                    <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--accent-purple)", marginTop: "4px" }}>
                      {report.industry?.market_segment || "N/A"}
                    </p>
                  </div>
                </div>

                <div style={{ padding: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)", borderRadius: "10px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Ideal Customer Profile (ICP)</span>
                  <p style={{ fontSize: "14px", color: "var(--text-primary)", marginTop: "6px", lineHeight: "1.5" }}>
                    {report.industry?.target_audience || "N/A"}
                  </p>
                </div>

                <div style={{ padding: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border)", borderRadius: "10px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase" }}>Classification Logic</span>
                  <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "6px", lineHeight: "1.6" }}>
                    {report.industry?.reasoning || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Business Canvas */}
        {activeTab === "business" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Header statistics */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "20px"
            }}>
              <div className="glass-card" style={{ padding: "20px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Business Type</span>
                <p style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-primary)", marginTop: "4px" }}>
                  {report.business_model?.business_type || "N/A"}
                </p>
              </div>
              <div className="glass-card" style={{ padding: "20px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Monetization Type</span>
                <p style={{ fontSize: "18px", fontWeight: 700, color: "var(--text-primary)", marginTop: "4px" }}>
                  {report.business_model?.monetization_type || "N/A"}
                </p>
              </div>
              <div className="glass-card" style={{ padding: "20px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Pricing Strategy</span>
                <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", marginTop: "4px", lineHeight: "1.4" }}>
                  {report.business_model?.pricing_strategy || "N/A"}
                </p>
              </div>
              <div className="glass-card" style={{ padding: "20px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>CAC Channels</span>
                <p style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", marginTop: "4px", lineHeight: "1.4" }}>
                  {report.business_model?.customer_acquisition || "N/A"}
                </p>
              </div>
            </div>

            {/* Canvas grid */}
            <div className="glass-card" style={{ padding: "32px" }}>
              <p className="section-label" style={{ marginBottom: "8px" }}>Strategic Canvas</p>
              <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "24px" }}>Business Model Canvas</h2>
              
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(5, 1fr)",
                gridTemplateRows: "repeat(2, minmax(130px, auto))",
                gap: "12px",
                marginBottom: "16px"
              }} className="grid-5-canvas">
                {/* Partners */}
                <div style={{ gridColumn: "1/2", gridRow: "1/3", border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#3b82f6", marginBottom: "8px" }}>🤝 Key Partners</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.key_partners || "N/A"}</p>
                </div>
                {/* Activities */}
                <div style={{ gridColumn: "2/3", gridRow: "1/2", border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#8b5cf6", marginBottom: "8px" }}>⚡ Key Activities</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.key_activities || "N/A"}</p>
                </div>
                {/* Resources */}
                <div style={{ gridColumn: "2/3", gridRow: "2/3", border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#06b6d4", marginBottom: "8px" }}>💎 Key Resources</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.key_resources || "N/A"}</p>
                </div>
                {/* Value Prop */}
                <div style={{ gridColumn: "3/4", gridRow: "1/3", border: "1px solid rgba(59, 130, 246, 0.2)", borderRadius: "12px", background: "rgba(59, 130, 246, 0.03)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#60a5fa", marginBottom: "8px" }}>✨ Value Propositions</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-primary)", lineHeight: 1.4, fontWeight: 500 }}>{canvas.value_proposition || "N/A"}</p>
                </div>
                {/* Relations */}
                <div style={{ gridColumn: "4/5", gridRow: "1/2", border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#f43f5e", marginBottom: "8px" }}>💌 Customer Relationships</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.customer_relationships || "N/A"}</p>
                </div>
                {/* Channels */}
                <div style={{ gridColumn: "4/5", gridRow: "2/3", border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#f59e0b", marginBottom: "8px" }}>📣 Channels</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.channels || "N/A"}</p>
                </div>
                {/* Segments */}
                <div style={{ gridColumn: "5/6", gridRow: "1/3", border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#10b981", marginBottom: "8px" }}>👥 Customer Segments</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.customer_segments || "N/A"}</p>
                </div>
              </div>

              {/* Cost & Revenue */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }} className="grid-2">
                <div style={{ border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#f43f5e", marginBottom: "8px" }}>💸 Cost Structure</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.cost_structure || "N/A"}</p>
                </div>
                <div style={{ border: "1px solid var(--border)", borderRadius: "12px", background: "rgba(255,255,255,0.01)", padding: "16px" }}>
                  <h4 style={{ fontSize: "12px", fontWeight: 700, color: "#10b981", marginBottom: "8px" }}>💰 Revenue Streams</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.4 }}>{canvas.revenue_streams || "N/A"}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Market & Competitors */}
        {activeTab === "market" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* TAM/SAM/SOM boxes */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "20px" }} className="grid-4">
              <div className="glass-card" style={{ padding: "24px", position: "relative" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 500 }}>TAM (Total Market)</span>
                <p style={{ fontSize: "28px", fontWeight: 800, color: "var(--accent-blue)", marginTop: "4px", fontFamily: "'Space Grotesk', sans-serif" }}>
                  {report.market?.tam || "N/A"}
                </p>
              </div>
              <div className="glass-card" style={{ padding: "24px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 500 }}>SAM (Serviceable Market)</span>
                <p style={{ fontSize: "28px", fontWeight: 800, color: "var(--accent-purple)", marginTop: "4px", fontFamily: "'Space Grotesk', sans-serif" }}>
                  {report.market?.sam || "N/A"}
                </p>
              </div>
              <div className="glass-card" style={{ padding: "24px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 500 }}>SOM (Share of Market)</span>
                <p style={{ fontSize: "28px", fontWeight: 800, color: "var(--accent-cyan)", marginTop: "4px", fontFamily: "'Space Grotesk', sans-serif" }}>
                  {report.market?.som || "N/A"}
                </p>
              </div>
              <div className="glass-card" style={{ padding: "24px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 500 }}>Market Growth Rate</span>
                <p style={{ fontSize: "28px", fontWeight: 800, color: "var(--accent-emerald)", marginTop: "4px", fontFamily: "'Space Grotesk', sans-serif" }}>
                  {report.market?.growth_rate || "N/A"}
                </p>
              </div>
            </div>

            {/* Trends and drivers */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }} className="grid-2">
              <div className="glass-card" style={{ padding: "24px" }}>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                  📈 Market Trends
                </h3>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {report.market?.trends?.map((trend, i) => (
                    <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                      <span style={{ color: "var(--accent-blue)", fontWeight: "bold" }}>→</span>
                      <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{trend}</span>
                    </li>
                  )) || <li style={{ fontSize: "13px", color: "var(--text-muted)" }}>No trends available.</li>}
                </ul>
              </div>

              <div className="glass-card" style={{ padding: "24px" }}>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                  ⚡ Market Drivers
                </h3>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {report.market?.key_drivers?.map((driver, i) => (
                    <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                      <span style={{ color: "var(--accent-emerald)", fontWeight: "bold" }}>✓</span>
                      <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{driver}</span>
                    </li>
                  )) || <li style={{ fontSize: "13px", color: "var(--text-muted)" }}>No drivers available.</li>}
                </ul>
              </div>
            </div>

            {/* Competitor matrix */}
            {report.competitors && <CompetitorMatrix competitors={report.competitors} />}

            {/* Sources list */}
            {report.market?.sources && report.market.sources.length > 0 && (
              <div className="glass-card" style={{ padding: "24px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)" }}>Data Sources</span>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
                  {report.market.sources.map((source, i) => (
                    <span key={i} style={{
                      fontSize: "12px",
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid var(--border)",
                      padding: "4px 12px",
                      borderRadius: "100px",
                      color: "var(--text-secondary)"
                    }}>
                      {source}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: SWOT */}
        {activeTab === "swot" && report.swot && (
          <SwotGrid swot={report.swot} />
        )}

        {/* Tab 5: Investor Memo */}
        {activeTab === "investor" && report.investor && (
          <InvestorMemo investor={report.investor} />
        )}

        {/* Tab 6: Founder Blueprint */}
        {activeTab === "founder" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {report.founder_feedback && <FounderFeedback feedback={report.founder_feedback} />}
            {report.roadmap && <RoadmapTimeline roadmap={report.roadmap} />}
          </div>
        )}

        {/* Tab 7: Pitch Deck */}
        {activeTab === "pitch" && report.pitch_deck && (
          <PitchDeck deck={report.pitch_deck} />
        )}

      </div>
    </div>
  );
}
