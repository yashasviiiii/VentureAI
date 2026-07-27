"use client";

import { useState } from "react";
import { CompetitorResult, Competitor } from "@/lib/types";

const TYPE_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; icon: string }> = {
  direct:      { label: "Direct Competitor", color: "#fb7185", bg: "rgba(244,63,94,0.08)",   border: "rgba(244,63,94,0.25)",   icon: "⚔️" },
  indirect:    { label: "Indirect Competitor", color: "#fbbf24", bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.25)",  icon: "↗️" },
  alternative: { label: "Alternative Solution", color: "#a78bfa", bg: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.25)", icon: "🔄" },
};

function CompetitorCard({ comp, index }: { comp: Competitor; index: number }) {
  const [showSimilarityDetails, setShowSimilarityDetails] = useState(false);
  const typeConfig = TYPE_CONFIG[comp.type] || TYPE_CONFIG.indirect;

  // Extract domain for display
  let displayDomain = "";
  let cleanUrl = comp.website || "";
  if (comp.website) {
    try {
      const url = new URL(comp.website.startsWith("http") ? comp.website : `https://${comp.website}`);
      displayDomain = url.hostname.replace("www.", "");
      cleanUrl = url.href;
    } catch {
      displayDomain = comp.website;
      cleanUrl = comp.website.startsWith("http") ? comp.website : `https://${comp.website}`;
    }
  }

  return (
    <div
      style={{
        background: "linear-gradient(145deg, rgba(13,21,38,0.95) 0%, rgba(17,29,53,0.85) 100%)",
        border: "1px solid var(--border)",
        borderRadius: "16px",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        transition: "border-color 0.2s, box-shadow 0.2s, transform 0.2s",
        position: "relative",
        overflow: "hidden",
        animationDelay: `${index * 0.08}s`,
      }}
      className="animate-fade-up competitor-card"
    >
      {/* Accent Top Bar */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: "3px",
        background: `linear-gradient(90deg, ${typeConfig.color}40, ${typeConfig.color}90, ${typeConfig.color}40)`,
      }} />

      {/* Header and Similarity Badge */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
            <h3 style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "var(--text-primary)",
              fontFamily: "'Space Grotesk', sans-serif",
              letterSpacing: "-0.02em",
            }}>
              {comp.name}
            </h3>
            <span style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "2px 10px",
              borderRadius: "100px",
              fontSize: "11px",
              fontWeight: 700,
              background: typeConfig.bg,
              color: typeConfig.color,
              border: `1px solid ${typeConfig.border}`,
            }}>
              <span>{typeConfig.icon}</span>
              {typeConfig.label}
            </span>
          </div>

          {/* Website Link */}
          {comp.website && (
            <a
              href={cleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontSize: "12px",
                color: "var(--accent-blue)",
                textDecoration: "none",
                background: "rgba(59,130,246,0.08)",
                border: "1px solid rgba(59,130,246,0.2)",
                padding: "3px 10px",
                borderRadius: "6px",
                fontWeight: 500,
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(59,130,246,0.15)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(59,130,246,0.08)";
              }}
            >
              <span>🌐</span>
              <span>{displayDomain}</span>
              <span style={{ opacity: 0.6 }}>↗</span>
            </a>
          )}
        </div>

        {/* Similarity Score — Visual Circle */}
        {comp.similarity_score !== undefined && (
          <div
            onClick={() => setShowSimilarityDetails(!showSimilarityDetails)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              cursor: "pointer",
              gap: "4px",
              flexShrink: 0,
            }}
            title="Click to see similarity breakdown"
          >
            {/* SVG Ring */}
            <div style={{ position: "relative", width: "56px", height: "56px" }}>
              <svg width="56" height="56" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
                <circle
                  cx="28" cy="28" r="22"
                  fill="none"
                  stroke={comp.similarity_score >= 70 ? "#fb7185" : comp.similarity_score >= 45 ? "#f59e0b" : "#10b981"}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 22}
                  strokeDashoffset={2 * Math.PI * 22 * (1 - comp.similarity_score / 100)}
                  transform="rotate(-90 28 28)"
                  style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)" }}
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{
                  fontSize: "11px", fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif",
                  color: comp.similarity_score >= 70 ? "#fb7185" : comp.similarity_score >= 45 ? "#f59e0b" : "#10b981",
                }}>
                  {comp.similarity_score}%
                </span>
              </div>
            </div>
            <span style={{ fontSize: "9px", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Overlap {showSimilarityDetails ? "▲" : "▼"}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Similarity Breakdown */}
      {showSimilarityDetails && comp.similarity_reasons && comp.similarity_reasons.length > 0 && (
        <div style={{
          background: "rgba(59, 130, 246, 0.03)",
          border: "1px solid rgba(59, 130, 246, 0.15)",
          borderRadius: "10px",
          padding: "12px 16px",
          fontSize: "12px",
          animation: "fadeIn 0.2s ease-out",
        }}>
          <span style={{ fontWeight: 700, color: "var(--accent-blue)", display: "block", marginBottom: "6px", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            🔍 Similarity Factors:
          </span>
          <ul style={{ margin: 0, paddingLeft: "16px", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "4px" }}>
            {comp.similarity_reasons.map((reason, i) => (
              <li key={i}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Description */}
      <p style={{
        fontSize: "13px",
        color: "var(--text-secondary)",
        lineHeight: "1.6",
        margin: 0,
      }}>
        {comp.description}
      </p>

      {/* Competitor Fact Sheet Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: "10px",
      }}>
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "8px", padding: "10px", textAlign: "center" }}>
          <span style={{ fontSize: "9px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "2px" }}>
            Founded
          </span>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-primary)" }}>
            {comp.founded || "N/A"}
          </span>
        </div>
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "8px", padding: "10px", textAlign: "center" }}>
          <span style={{ fontSize: "9px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "2px" }}>
            Funding
          </span>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>
            {comp.funding || "N/A"}
          </span>
        </div>
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "8px", padding: "10px", textAlign: "center" }}>
          <span style={{ fontSize: "9px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "2px" }}>
            Users / Scale
          </span>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>
            {comp.users || "N/A"}
          </span>
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      {((comp.strengths && comp.strengths.length > 0) || (comp.weaknesses && comp.weaknesses.length > 0)) && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {comp.strengths && comp.strengths.length > 0 && (
            <div style={{ background: "rgba(16,185,129,0.03)", border: "1px solid rgba(16,185,129,0.12)", borderRadius: "10px", padding: "12px" }}>
              <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--accent-emerald)", display: "block", marginBottom: "6px", textTransform: "uppercase" }}>
                🟢 Strengths
              </span>
              <ul style={{ margin: 0, paddingLeft: "14px", fontSize: "11px", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "4px" }}>
                {comp.strengths.map((str, i) => (
                  <li key={i}>{str}</li>
                ))}
              </ul>
            </div>
          )}
          {comp.weaknesses && comp.weaknesses.length > 0 && (
            <div style={{ background: "rgba(244,63,94,0.03)", border: "1px solid rgba(244,63,94,0.12)", borderRadius: "10px", padding: "12px" }}>
              <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--accent-rose)", display: "block", marginBottom: "6px", textTransform: "uppercase" }}>
                🔴 Weaknesses
              </span>
              <ul style={{ margin: 0, paddingLeft: "14px", fontSize: "11px", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "4px" }}>
                {comp.weaknesses.map((weak, i) => (
                  <li key={i}>{weak}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Relevance Reason */}
      {comp.reason_it_competes && (
        <div style={{
          background: "rgba(255,255,255,0.015)",
          border: "1px solid rgba(255,255,255,0.05)",
          borderRadius: "10px",
          padding: "12px 14px",
        }}>
          <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Competitive Positioning
          </span>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", margin: 0, lineHeight: "1.5", fontStyle: "italic" }}>
            "{comp.reason_it_competes}"
          </p>
        </div>
      )}
    </div>
  );
}

export default function CompetitorMatrix({
  competitors: data,
  researchSources,
}: {
  competitors: CompetitorResult;
  researchSources?: any[];
}) {
  const [showSources, setShowSources] = useState(false);

  if (!data) {
    return (
      <div className="glass-card" style={{ padding: "32px", textAlign: "center" }}>
        <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No competitor data available.</p>
      </div>
    );
  }

  const competitors = data.competitors || [];
  const { differentiation_summary, gap_analysis, confidence_score, confidence_explanation } = data;

  const directCount = competitors.filter(c => c.type === "direct").length;
  const indirectCount = competitors.filter(c => c.type === "indirect").length;
  const altCount = competitors.filter(c => c.type === "alternative").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      
      {/* 1. Gap Analysis Section */}
      {gap_analysis && (
        <div style={{
          background: "linear-gradient(135deg, rgba(59,130,246,0.06) 0%, rgba(139,92,246,0.06) 100%)",
          border: "1px solid rgba(59,130,246,0.2)",
          borderRadius: "16px",
          padding: "28px 32px",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "24px" }}>🔍</span>
            <div>
              <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--accent-blue)", margin: 0 }}>
                Competitive Edge
              </p>
              <h3 style={{ fontSize: "18px", fontWeight: 700, margin: 0, fontFamily: "'Space Grotesk', sans-serif" }}>
                Gap Identified in Existing Market
              </h3>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "24px" }} className="grid-2">
            <div>
              <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.7", margin: 0 }}>
                {gap_analysis.detailed_gap}
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {gap_analysis.existing_products && gap_analysis.existing_products.length > 0 && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>Analyzed:</span>
                  {gap_analysis.existing_products.map((prod, i) => (
                    <span key={i} style={{ background: "rgba(255, 255, 255, 0.04)", border: "1px solid var(--border)", borderRadius: "6px", padding: "3px 10px", fontSize: "11px", color: "var(--text-secondary)", fontWeight: 600 }}>
                      ✓ {prod}
                    </span>
                  ))}
                </div>
              )}
              {gap_analysis.missing_features && gap_analysis.missing_features.length > 0 && (
                <div style={{ background: "rgba(59, 130, 246, 0.03)", border: "1px solid rgba(59,130,246,0.1)", borderRadius: "10px", padding: "12px" }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--accent-blue)", display: "block", marginBottom: "6px", textTransform: "uppercase" }}>
                    Missing Features in Incumbents
                  </span>
                  <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "12px", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "4px" }}>
                    {gap_analysis.missing_features.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Overview and Count Stats */}
      <div className="glass-card" style={{ padding: "28px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
          <div style={{ flex: 1, minWidth: "280px" }}>
            <p className="section-label" style={{ marginBottom: "6px" }}>Competitor Mapping</p>
            <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "12px", fontFamily: "'Space Grotesk', sans-serif" }}>
              Competitor Landscape
            </h2>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.7", maxWidth: "680px", margin: 0 }}>
              {differentiation_summary || "Competitive analysis complete."}
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", flexShrink: 0 }}>
            {[
              { label: "Direct", count: directCount, color: "#fb7185", bg: "rgba(244,63,94,0.1)" },
              { label: "Indirect", count: indirectCount, color: "#fbbf24", bg: "rgba(245,158,11,0.1)" },
              { label: "Alt.", count: altCount, color: "#a78bfa", bg: "rgba(139,92,246,0.1)" },
            ].map(({ label, count, color, bg }) => (
              <div key={label} style={{ textAlign: "center", background: bg, border: `1px solid ${color}30`, borderRadius: "10px", padding: "10px 16px", minWidth: "56px" }}>
                <div style={{ fontSize: "22px", fontWeight: 800, color, fontFamily: "'Space Grotesk', sans-serif" }}>{count}</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 600 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {confidence_score !== undefined && (
          <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: confidence_score >= 70 ? "rgba(16,185,129,0.1)" : confidence_score >= 40 ? "rgba(245,158,11,0.1)" : "rgba(244,63,94,0.1)",
              border: `1px solid ${confidence_score >= 70 ? "rgba(16,185,129,0.3)" : confidence_score >= 40 ? "rgba(245,158,11,0.3)" : "rgba(244,63,94,0.3)"}`,
              borderRadius: "8px",
              padding: "6px 12px",
            }}>
              <span style={{ fontSize: "12px" }}>🎯</span>
              <span style={{ fontSize: "12px", fontWeight: 700, color: confidence_score >= 70 ? "#34d399" : confidence_score >= 40 ? "#fbbf24" : "#fb7185" }}>
                Search Confidence: {confidence_score}%
              </span>
            </div>
            {confidence_explanation && (
              <span style={{ fontSize: "12px", color: "var(--text-muted)", fontStyle: "italic" }}>{confidence_explanation}</span>
            )}
          </div>
        )}
      </div>

      {/* 3. Competitor Cards Grid */}
      {competitors.length === 0 ? (
        <div className="glass-card" style={{ padding: "32px", textAlign: "center" }}>
          <span style={{ fontSize: "32px", display: "block", marginBottom: "12px" }}>🔎</span>
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>No competitors identified yet.</p>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
          gap: "20px",
        }}>
          {competitors.map((comp, i) => (
            <CompetitorCard key={i} comp={comp} index={i} />
          ))}
        </div>
      )}

      {/* 4. Evidence Used Section (Perplexity-style sources panel) */}
      {researchSources && researchSources.length > 0 && (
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
                Evidence Used to Identify Competitors ({researchSources.length})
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
              {researchSources.map((source, i) => (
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
      )}

      {/* 5. Legend */}
      <div className="glass-card" style={{ padding: "16px 24px" }}>
        <div style={{ display: "flex", gap: "20px", alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Legend
          </span>
          {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: cfg.color,
              }} />
              <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: 500 }}>{cfg.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
