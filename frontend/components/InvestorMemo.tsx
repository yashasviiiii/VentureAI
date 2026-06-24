"use client";

import { InvestorResult } from "@/lib/types";

function getRecommendationStyle(rec: string) {
  const normalized = rec.toLowerCase();
  if (normalized.includes("strong buy")) return "rec-strong-buy";
  if (normalized.includes("buy")) return "rec-buy";
  if (normalized.includes("hold")) return "rec-hold";
  return "rec-pass";
}

export default function InvestorMemo({ investor }: { investor: InvestorResult }) {
  const recClass = getRecommendationStyle(investor.recommendation);

  return (
    <div className="glass-card" style={{ padding: "32px" }}>
      {/* Header with Recommendation Badge */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "28px",
        flexWrap: "wrap",
        gap: "16px"
      }}>
        <div>
          <p className="section-label" style={{ marginBottom: "8px" }}>Investor Analysis</p>
          <h2 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-primary)" }}>
            Investment Memo
          </h2>
        </div>
        <div className={`badge ${recClass}`} style={{
          padding: "8px 18px",
          fontSize: "14px",
          fontWeight: 700,
          borderRadius: "100px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)"
        }}>
          🎯 Recommendation: {investor.recommendation}
        </div>
      </div>

      {/* Investment Thesis Section */}
      <div style={{
        background: "rgba(59, 130, 246, 0.04)",
        border: "1px solid rgba(59, 130, 246, 0.15)",
        borderRadius: "var(--radius)",
        padding: "24px",
        marginBottom: "28px"
      }}>
        <h3 style={{
          fontSize: "14px",
          fontWeight: 700,
          color: "var(--accent-blue)",
          marginBottom: "10px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          textTransform: "uppercase",
          letterSpacing: "0.05em"
        }}>
          💡 Investment Thesis
        </h3>
        <p style={{
          fontSize: "14px",
          color: "var(--text-primary)",
          lineHeight: "1.7",
          whiteSpace: "pre-line"
        }}>
          {investor.investment_thesis}
        </p>
      </div>

      {/* Analysis Grid (Market Potential, Defensibility, Growth Potential) */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "20px",
        marginBottom: "28px"
      }}>
        {/* Market Potential */}
        <div style={{
          background: "rgba(255, 255, 255, 0.02)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          padding: "20px",
          transition: "border-color 0.2s"
        }}>
          <h4 style={{ fontSize: "14px", fontWeight: 700, color: "#60a5fa", marginBottom: "8px" }}>
            📈 Market Potential
          </h4>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            {investor.market_potential}
          </p>
        </div>

        {/* Defensibility */}
        <div style={{
          background: "rgba(255, 255, 255, 0.02)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <h4 style={{ fontSize: "14px", fontWeight: 700, color: "#34d399", marginBottom: "8px" }}>
            🛡️ Defensibility & Moat
          </h4>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            {investor.defensibility}
          </p>
        </div>

        {/* Growth Potential */}
        <div style={{
          background: "rgba(255, 255, 255, 0.02)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          padding: "20px"
        }}>
          <h4 style={{ fontSize: "14px", fontWeight: 700, color: "#a78bfa", marginBottom: "8px" }}>
            ⚡ Growth Scale
          </h4>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            {investor.growth_potential}
          </p>
        </div>
      </div>

      {/* Risks & Exit Opportunities columns */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "24px",
        marginTop: "12px"
      }} className="grid-2">
        {/* Risks Column */}
        <div style={{
          background: "rgba(244, 63, 94, 0.03)",
          border: "1px solid rgba(244, 63, 94, 0.15)",
          borderRadius: "var(--radius)",
          padding: "24px"
        }}>
          <h4 style={{
            fontSize: "14px",
            fontWeight: 700,
            color: "#fb7185",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            ⚠️ Major Investment Risks
          </h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
            {investor.major_risks.map((risk, idx) => (
              <li key={idx} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span style={{ color: "#fb7185", fontWeight: "bold" }}>•</span>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  {risk}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Exit Opportunities Column */}
        <div style={{
          background: "rgba(6, 182, 212, 0.03)",
          border: "1px solid rgba(6, 182, 212, 0.15)",
          borderRadius: "var(--radius)",
          padding: "24px"
        }}>
          <h4 style={{
            fontSize: "14px",
            fontWeight: 700,
            color: "#22d3ee",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            🚀 Exit Opportunities
          </h4>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
            {investor.exit_opportunities.map((exit, idx) => (
              <li key={idx} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span style={{ color: "#22d3ee", fontWeight: "bold" }}>•</span>
                <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  {exit}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
