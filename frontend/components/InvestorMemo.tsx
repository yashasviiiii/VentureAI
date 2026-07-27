"use client";

import { useState } from "react";
import { InvestorResult } from "@/lib/types";

function getRecommendationStyle(rec: string) {
  const normalized = rec.toLowerCase();
  if (normalized.includes("strong buy")) return { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", color: "#10b981", label: "Strong Buy" };
  if (normalized.includes("buy")) return { bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.3)", color: "#3b82f6", label: "Buy" };
  if (normalized.includes("hold")) return { bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.3)", color: "#f59e0b", label: "Hold" };
  return { bg: "rgba(244,63,94,0.12)", border: "rgba(244,63,94,0.3)", color: "#fb7185", label: "Pass" };
}

export default function InvestorMemo({ investor }: { investor: InvestorResult }) {
  const [showDebate, setShowDebate] = useState(false);
  const recStyle = getRecommendationStyle(investor.recommendation);
  const confidence = investor.confidence_score;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* === Header Card === */}
      <div className="glass-card" style={{ padding: "32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px", marginBottom: "28px" }}>
          <div>
            <p className="section-label" style={{ marginBottom: "8px" }}>VC Partner Analysis</p>
            <h2 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Space Grotesk', sans-serif" }}>
              Investment Memo
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              padding: "10px 20px", borderRadius: "100px",
              background: recStyle.bg, border: `1px solid ${recStyle.border}`,
              fontSize: "14px", fontWeight: 700, color: recStyle.color,
              boxShadow: `0 4px 20px ${recStyle.bg}`,
            }}>
              🎯 {recStyle.label}
            </div>
            {confidence !== undefined && (
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                Data Confidence: <span style={{ fontWeight: 700, color: recStyle.color }}>{confidence}%</span>
              </span>
            )}
          </div>
        </div>

        {/* Confidence bar */}
        {confidence !== undefined && (
          <div style={{ marginBottom: "24px" }}>
            <div style={{ height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "100px", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${confidence}%`,
                background: `linear-gradient(90deg, ${recStyle.color}80, ${recStyle.color})`,
                borderRadius: "100px",
                transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)",
              }} />
            </div>
            {investor.confidence_explanation && (
              <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "6px", lineHeight: "1.4" }}>
                {investor.confidence_explanation}
              </p>
            )}
          </div>
        )}

        {/* Investment Thesis */}
        <div style={{
          background: "rgba(59, 130, 246, 0.04)", border: "1px solid rgba(59, 130, 246, 0.15)",
          borderRadius: "12px", padding: "24px",
        }}>
          <h3 style={{
            fontSize: "11px", fontWeight: 700, color: "var(--accent-blue)", marginBottom: "12px",
            display: "flex", alignItems: "center", gap: "8px",
            textTransform: "uppercase", letterSpacing: "0.08em",
          }}>
            💡 Investment Thesis
          </h3>
          <p style={{ fontSize: "14px", color: "var(--text-primary)", lineHeight: "1.7", whiteSpace: "pre-line" }}>
            {investor.investment_thesis}
          </p>
        </div>
      </div>

      {/* === Bull / Bear Case === */}
      {(investor.bull_case || investor.bear_case) && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }} className="grid-2">
          {investor.bull_case && (
            <div style={{
              background: "rgba(16,185,129,0.03)", border: "1px solid rgba(16,185,129,0.15)",
              borderRadius: "16px", padding: "24px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                <span style={{ fontSize: "20px" }}>🐂</span>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#10b981", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Bull Case — Best Outcome
                </span>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.7" }}>
                {investor.bull_case}
              </p>
            </div>
          )}
          {investor.bear_case && (
            <div style={{
              background: "rgba(244,63,94,0.03)", border: "1px solid rgba(244,63,94,0.15)",
              borderRadius: "16px", padding: "24px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                <span style={{ fontSize: "20px" }}>🐻</span>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#fb7185", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Bear Case — Risk Scenario
                </span>
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.7" }}>
                {investor.bear_case}
              </p>
            </div>
          )}
        </div>
      )}

      {/* === Analysis Grid === */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
        {[
          { icon: "📈", label: "Market Potential", value: investor.market_potential, color: "#60a5fa" },
          { icon: "🛡️", label: "Defensibility & Moat", value: investor.defensibility, color: "#34d399" },
          { icon: "⚡", label: "Growth Scale", value: investor.growth_potential, color: "#a78bfa" },
        ].map(({ icon, label, value, color }) => (
          <div key={label} className="glass-card" style={{ padding: "20px" }}>
            <h4 style={{ fontSize: "12px", fontWeight: 700, color, marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
              <span>{icon}</span> {label}
            </h4>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", margin: 0 }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* === Risks & Exits === */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }} className="grid-2">
        <div className="glass-card" style={{ padding: "24px", background: "rgba(244,63,94,0.03)", border: "1px solid rgba(244,63,94,0.15)" }}>
          <h4 style={{ fontSize: "13px", fontWeight: 700, color: "#fb7185", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            ⚠️ Major Investment Risks
          </h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
            {investor.major_risks.map((risk, idx) => (
              <li key={idx} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span style={{ color: "#fb7185", fontWeight: "bold", flexShrink: 0 }}>•</span>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{risk}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card" style={{ padding: "24px", background: "rgba(6,182,212,0.03)", border: "1px solid rgba(6,182,212,0.15)" }}>
          <h4 style={{ fontSize: "13px", fontWeight: 700, color: "#22d3ee", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            🚀 Exit Opportunities
          </h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
            {investor.exit_opportunities.map((exit, idx) => (
              <li key={idx} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span style={{ color: "#22d3ee", fontWeight: "bold", flexShrink: 0 }}>•</span>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{exit}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* === Partner Debate Transcript === */}
      {investor.debate_transcript && investor.debate_transcript.length > 0 && (
        <div className="glass-card" style={{ padding: "24px" }}>
          <div
            onClick={() => setShowDebate(!showDebate)}
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", marginBottom: showDebate ? "20px" : "0" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "18px" }}>🎙️</span>
              <div>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)", display: "block" }}>
                  Simulated Partner Debate
                </span>
                <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  Bull vs. Bear — IC-style investment committee argument
                </span>
              </div>
            </div>
            <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>
              {showDebate ? "Hide ▲" : "Show Debate ▼"}
            </span>
          </div>

          {showDebate && (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", animation: "fadeIn 0.25s ease-out" }}>
              {investor.debate_transcript.map((msg, i) => {
                const isBull = msg.role === "Bull Investor";
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      flexDirection: isBull ? "row" : "row-reverse",
                      gap: "12px",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* Avatar */}
                    <div style={{
                      width: "34px", height: "34px", borderRadius: "50%", flexShrink: 0,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "16px",
                      background: isBull ? "rgba(16,185,129,0.15)" : "rgba(244,63,94,0.15)",
                      border: `1px solid ${isBull ? "rgba(16,185,129,0.3)" : "rgba(244,63,94,0.3)"}`,
                    }}>
                      {isBull ? "🐂" : "🐻"}
                    </div>

                    {/* Message bubble */}
                    <div style={{
                      maxWidth: "72%",
                      background: isBull ? "rgba(16,185,129,0.04)" : "rgba(244,63,94,0.04)",
                      border: `1px solid ${isBull ? "rgba(16,185,129,0.12)" : "rgba(244,63,94,0.12)"}`,
                      borderRadius: "12px",
                      padding: "12px 16px",
                    }}>
                      <span style={{
                        fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em",
                        color: isBull ? "#10b981" : "#fb7185",
                        display: "block", marginBottom: "6px",
                      }}>
                        {msg.role}
                      </span>
                      <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", margin: 0 }}>
                        {msg.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
