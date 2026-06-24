"use client";

import { CompetitorResult } from "@/lib/types";

const TYPE_STYLE: Record<string, { label: string; color: string; bg: string }> = {
  direct:      { label: "Direct",      color: "#fb7185", bg: "rgba(244,63,94,0.1)" },
  indirect:    { label: "Indirect",    color: "#fbbf24", bg: "rgba(245,158,11,0.1)" },
  alternative: { label: "Alternative", color: "#a78bfa", bg: "rgba(139,92,246,0.1)" },
};

export default function CompetitorMatrix({ competitors: data }: { competitors: CompetitorResult }) {
  const { competitors, differentiation_summary } = data;

  return (
    <div className="glass-card" style={{ padding: "32px" }}>
      <p className="section-label" style={{ marginBottom: "8px" }}>Competitive Intelligence</p>
      <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "8px" }}>
        Competitor Matrix
      </h2>
      <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "24px", lineHeight: 1.6 }}>
        {differentiation_summary}
      </p>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Company", "Type", "Pricing", "Market Reach", "Key Differentiator"].map((col) => (
                <th key={col} style={{
                  textAlign: "left",
                  padding: "10px 14px",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                  borderBottom: "1px solid var(--border)",
                  whiteSpace: "nowrap",
                }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {competitors.map((comp, i) => {
              const typeStyle = TYPE_STYLE[comp.type] || TYPE_STYLE.indirect;
              return (
                <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <td style={{ padding: "14px 14px" }}>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "2px" }}>
                        {comp.website ? (
                          <a
                            href={comp.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "var(--accent-blue)", textDecoration: "none" }}
                            onMouseEnter={e => (e.target as HTMLElement).style.textDecoration = "underline"}
                            onMouseLeave={e => (e.target as HTMLElement).style.textDecoration = "none"}
                          >
                            {comp.name} ↗
                          </a>
                        ) : comp.name}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.4 }}>
                        {comp.description}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 14px" }}>
                    <span style={{
                      display: "inline-block",
                      padding: "3px 10px",
                      borderRadius: "100px",
                      fontSize: "11px",
                      fontWeight: 700,
                      background: typeStyle.bg,
                      color: typeStyle.color,
                    }}>
                      {typeStyle.label}
                    </span>
                  </td>
                  <td style={{ padding: "14px 14px", fontSize: "13px", color: "var(--text-secondary)" }}>
                    {comp.pricing}
                  </td>
                  <td style={{ padding: "14px 14px", fontSize: "13px", color: "var(--text-secondary)" }}>
                    {comp.market_reach}
                  </td>
                  <td style={{ padding: "14px 14px", fontSize: "13px", color: "var(--text-secondary)", maxWidth: "220px" }}>
                    {comp.key_differentiator}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
