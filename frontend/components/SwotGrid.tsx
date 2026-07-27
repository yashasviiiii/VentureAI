"use client";

import { SwotResult } from "@/lib/types";

const QUADRANTS = [
  {
    key: "strengths" as const,
    label: "Strengths",
    icon: "💪",
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.07)",
    border: "rgba(16, 185, 129, 0.2)",
    dot: "#10b981",
  },
  {
    key: "weaknesses" as const,
    label: "Weaknesses",
    icon: "⚠️",
    color: "#f43f5e",
    bg: "rgba(244, 63, 94, 0.07)",
    border: "rgba(244, 63, 94, 0.2)",
    dot: "#f43f5e",
  },
  {
    key: "opportunities" as const,
    label: "Opportunities",
    icon: "🚀",
    color: "#3b82f6",
    bg: "rgba(59, 130, 246, 0.07)",
    border: "rgba(59, 130, 246, 0.2)",
    dot: "#3b82f6",
  },
  {
    key: "threats" as const,
    label: "Threats",
    icon: "🔥",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.07)",
    border: "rgba(245, 158, 11, 0.2)",
    dot: "#f59e0b",
  },
];

export default function SwotGrid({ swot }: { swot: SwotResult }) {
  return (
    <div className="glass-card" style={{ padding: "32px" }}>
      <p className="section-label" style={{ marginBottom: "8px" }}>SWOT Analysis</p>
      <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "24px" }}>
        Strategic Assessment
      </h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "16px",
      }}>
        {QUADRANTS.map(({ key, label, icon, color, bg, border, dot }) => (
          <div
            key={key}
            style={{
              background: bg,
              border: `1px solid ${border}`,
              borderRadius: "14px",
              padding: "20px",
            }}
          >
            <div style={{
              display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px",
            }}>
              <span style={{ fontSize: "16px" }}>{icon}</span>
              <span style={{ fontSize: "14px", fontWeight: 700, color }}>{label}</span>
              <span style={{
                marginLeft: "auto",
                background: `${color}20`,
                color,
                fontSize: "11px",
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: "100px",
              }}>
                {swot[key].length}
              </span>
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {swot[key].map((item, i) => {
                // Handle both plain string and {point, evidence} object formats
                const text = typeof item === "string" ? item : (item as any)?.point ?? (item as any)?.value ?? String(item);
                const evidence = typeof item === "object" ? (item as any)?.evidence : null;
                return (
                  <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                    <span style={{
                      width: 6, height: 6,
                      borderRadius: "50%",
                      background: dot,
                      flexShrink: 0,
                      marginTop: "6px",
                    }} />
                    <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                      {text}
                      {evidence && (
                        <span style={{ display: "block", fontSize: "11px", color: "var(--text-muted)", marginTop: "2px", fontStyle: "italic" }}>
                          → {evidence}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
