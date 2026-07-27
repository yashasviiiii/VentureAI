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

function MarketMetricCard({
  title,
  metric,
  accentColor,
  icon,
}: {
  title: string;
  metric: any;
  accentColor: string;
  icon: string;
}) {
  const value = typeof metric === "string" ? metric : metric?.value || "N/A";
  const sourceName = typeof metric === "object" ? metric?.source_name : null;
  const sourceUrl = typeof metric === "object" ? metric?.source_url : null;
  const sourceReport = typeof metric === "object" ? metric?.source_report : null;
  const extract = typeof metric === "object" ? metric?.extract : null;
  const reasoning = typeof metric === "object" ? metric?.reasoning : null;
  const confidence = typeof metric === "object" ? metric?.confidence_score : null;

  return (
    <div className="glass-card" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "16px", minHeight: "200px" }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>{title}</span>
          <span style={{ fontSize: "18px" }}>{icon}</span>
        </div>
        <p style={{ fontSize: "22px", fontWeight: 800, color: accentColor, marginTop: "8px", fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1.2 }}>
          {value}
        </p>
        {/* Confidence bar */}
        {confidence !== undefined && confidence !== null && (
          <div style={{ marginTop: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
              <span style={{ fontSize: "9px", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Data confidence</span>
              <span style={{ fontSize: "10px", fontWeight: 700, color: confidence >= 75 ? "var(--accent-emerald)" : "var(--accent-amber)" }}>{confidence}%</span>
            </div>
            <div style={{ height: "3px", background: "rgba(255,255,255,0.06)", borderRadius: "100px", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${confidence}%`,
                background: confidence >= 75 ? "linear-gradient(90deg, #059669, #10b981)" : "linear-gradient(90deg, #d97706, #f59e0b)",
                borderRadius: "100px",
                transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)"
              }} />
            </div>
          </div>
        )}
      </div>

      {(sourceName || sourceReport || extract || reasoning) && (
        <div style={{ fontSize: "11px", borderTop: "1px solid var(--border)", paddingTop: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
          {sourceName && (
            <div style={{ color: "var(--text-secondary)", fontWeight: 600 }}>
              <span style={{ marginRight: "4px" }}>{icon}</span>
              <span>Source: </span>
              {sourceUrl ? (
                <a
                  href={sourceUrl.startsWith("http") ? sourceUrl : `https://${sourceUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--accent-blue)", textDecoration: "none" }}
                  onMouseEnter={e => (e.target as HTMLElement).style.textDecoration = "underline"}
                  onMouseLeave={e => (e.target as HTMLElement).style.textDecoration = "none"}
                >
                  {sourceName} ↗
                </a>
              ) : (
                sourceName
              )}
            </div>
          )}
          
          {sourceReport && (
            <div style={{ color: "var(--text-secondary)" }}>
              <span style={{ fontWeight: 600 }}>Report: </span>
              <span style={{ color: "var(--text-primary)" }}>{sourceReport}</span>
            </div>
          )}

          {extract && (
            <div style={{
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              borderRadius: "6px",
              padding: "8px 10px",
              color: "var(--text-secondary)",
              lineHeight: "1.4",
              fontStyle: "italic"
            }}>
              "{extract}"
            </div>
          )}

          {reasoning && (
            <p style={{ color: "var(--text-muted)", margin: 0, lineHeight: "1.4" }}>
              {reasoning}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function MarketEvidencePanel({ sources }: { sources: any[] }) {
  const [showSources, setShowSources] = useState(false);
  return (
    <div className="glass-card" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <div
        onClick={() => setShowSources(!showSources)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "16px" }}>📋</span>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Evidence Used for Market Sizing & Trends ({sources.length})
          </span>
        </div>
        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
          {showSources ? "Hide Sources ▲" : "Show Sources ▼"}
        </span>
      </div>

      {showSources && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "12px",
          marginTop: "8px",
          animation: "fadeIn 0.25s ease-out",
        }}>
          {sources.map((source, i) => (
            <div
              key={i}
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "12px 14px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "8px",
              }}
            >
              <div>
                <h4 style={{ fontSize: "12px", fontWeight: 700, margin: 0, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" }}>
                  {source.title}
                </h4>
                <p style={{ fontSize: "11px", color: "var(--text-muted)", margin: "4px 0 0 0", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", lineHeight: "1.4" }}>
                  {source.snippet}
                </p>
              </div>
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: "11px",
                    color: "var(--accent-blue)",
                    textDecoration: "none",
                    fontWeight: 600,
                    alignSelf: "flex-start",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    maxWidth: "100%",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.textDecoration = "underline")}
                  onMouseLeave={e => (e.currentTarget.style.textDecoration = "none")}
                >
                  {source.url.replace(/^https?:\/\/(www\.)?/, "")} ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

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
          <button
            className="btn-ghost"
            onClick={() => router.push("/history")}
            id="results-history-btn"
            style={{ padding: "8px 14px", display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}
          >
            <span>🗂️</span><span>History</span>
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
              <MarketMetricCard
                title="TAM (Total Market)"
                metric={report.market?.tam}
                accentColor="var(--accent-blue)"
                icon="📊"
              />
              <MarketMetricCard
                title="SAM (Serviceable Market)"
                metric={report.market?.sam}
                accentColor="var(--accent-purple)"
                icon="🎯"
              />
              <MarketMetricCard
                title="SOM (Share of Market)"
                metric={report.market?.som}
                accentColor="var(--accent-cyan)"
                icon="📈"
              />
              <MarketMetricCard
                title="Market Growth Rate"
                metric={report.market?.growth_rate}
                accentColor="var(--accent-emerald)"
                icon="🚀"
              />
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
            {report.competitors != null && (
              <CompetitorMatrix
                competitors={report.competitors}
                researchSources={report.research_sources?.competitor_discovery}
              />
            )}

            {/* Market Evidence panel */}
            {report.research_sources?.market_opportunity && report.research_sources.market_opportunity.length > 0 && (
              <MarketEvidencePanel sources={report.research_sources.market_opportunity} />
            )}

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

            {/* Adversarial Risk Analysis */}
            {report.challenges && (
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {/* Failure Modes */}
                {report.challenges.why_it_might_fail && report.challenges.why_it_might_fail.length > 0 && (
                  <div className="glass-card" style={{ padding: "28px" }}>
                    <div style={{ marginBottom: "20px" }}>
                      <p className="section-label" style={{ marginBottom: "6px" }}>Adversarial VC Analysis</p>
                      <h3 style={{ fontSize: "18px", fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>
                        Why This Could Fail
                      </h3>
                      <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
                        Specific failure modes — each with a concrete mitigation playbook.
                      </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {report.challenges.why_it_might_fail.map((fm, i) => (
                        <div key={i} style={{
                          border: "1px solid rgba(244,63,94,0.15)",
                          borderLeft: "3px solid rgba(244,63,94,0.5)",
                          borderRadius: "12px",
                          padding: "18px 20px",
                          background: "rgba(244,63,94,0.02)",
                          display: "flex", flexDirection: "column", gap: "12px",
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontSize: "16px" }}>⚠️</span>
                            <h4 style={{ fontSize: "14px", fontWeight: 700, color: "#fb7185", margin: 0, fontFamily: "'Space Grotesk', sans-serif" }}>
                              {fm.title}
                            </h4>
                          </div>
                          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", margin: 0 }}>
                            {fm.description}
                          </p>
                          <div style={{
                            background: "rgba(16,185,129,0.04)",
                            border: "1px solid rgba(16,185,129,0.15)",
                            borderRadius: "8px", padding: "12px 14px",
                          }}>
                            <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--accent-emerald)", display: "block", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                              ✓ Mitigation Strategy
                            </span>
                            <p style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.5", margin: 0 }}>
                              {fm.mitigation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottlenecks & Red Flags */}
                {((report.challenges.critical_bottlenecks && report.challenges.critical_bottlenecks.length > 0) ||
                  (report.challenges.red_flags && report.challenges.red_flags.length > 0)) && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }} className="grid-2">
                    {report.challenges.critical_bottlenecks && report.challenges.critical_bottlenecks.length > 0 && (
                      <div className="glass-card" style={{ padding: "24px", border: "1px solid rgba(245,158,11,0.2)" }}>
                        <h4 style={{ fontSize: "13px", fontWeight: 700, color: "var(--accent-amber)", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                          🚧 Critical Bottlenecks
                        </h4>
                        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                          {report.challenges.critical_bottlenecks.map((b, i) => (
                            <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                              <span style={{ color: "var(--accent-amber)", flexShrink: 0, fontWeight: "bold" }}>→</span>
                              <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {report.challenges.red_flags && report.challenges.red_flags.length > 0 && (
                      <div className="glass-card" style={{ padding: "24px", border: "1px solid rgba(244,63,94,0.2)" }}>
                        <h4 style={{ fontSize: "13px", fontWeight: 700, color: "#fb7185", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
                          🚩 VC Red Flags
                        </h4>
                        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                          {report.challenges.red_flags.map((flag, i) => (
                            <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                              <span style={{ color: "#fb7185", flexShrink: 0, fontWeight: "bold" }}>⚑</span>
                              <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.5" }}>{flag}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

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
