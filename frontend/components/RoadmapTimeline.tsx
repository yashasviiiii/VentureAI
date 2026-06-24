"use client";

import { RoadmapMilestone } from "@/lib/types";

const PHASE_META: Record<string, { label: string; color: string; gradient: string; icon: string }> = {
  "30-day": {
    label: "30 Days",
    color: "#10b981",
    gradient: "linear-gradient(135deg, #10b981, #06b6d4)",
    icon: "🌱",
  },
  "90-day": {
    label: "90 Days",
    color: "#3b82f6",
    gradient: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    icon: "⚡",
  },
  "1-year": {
    label: "1 Year",
    color: "#8b5cf6",
    gradient: "linear-gradient(135deg, #8b5cf6, #f43f5e)",
    icon: "🚀",
  },
};

export default function RoadmapTimeline({ roadmap }: { roadmap: RoadmapMilestone[] }) {
  return (
    <div className="glass-card" style={{ padding: "32px" }}>
      <p className="section-label" style={{ marginBottom: "8px" }}>Execution Roadmap</p>
      <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "28px" }}>
        Growth Timeline
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
        {roadmap.map((milestone, idx) => {
          const meta = PHASE_META[milestone.phase] || PHASE_META["30-day"];
          const isLast = idx === roadmap.length - 1;

          return (
            <div key={idx} style={{ display: "flex", gap: "20px", position: "relative" }}>
              {/* Timeline column */}
              <div style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                width: "48px", flexShrink: 0,
              }}>
                {/* Node */}
                <div style={{
                  width: 48, height: 48,
                  borderRadius: "14px",
                  background: meta.gradient,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "20px",
                  boxShadow: `0 4px 20px ${meta.color}30`,
                  flexShrink: 0,
                  zIndex: 1,
                }}>
                  {meta.icon}
                </div>
                {/* Connector line */}
                {!isLast && (
                  <div style={{
                    width: 2, flex: 1, minHeight: "32px",
                    background: `linear-gradient(to bottom, ${meta.color}60, transparent)`,
                    marginTop: "4px",
                  }} />
                )}
              </div>

              {/* Content */}
              <div style={{ flex: 1, paddingBottom: isLast ? 0 : "28px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", paddingTop: "10px" }}>
                  <span style={{
                    padding: "3px 12px", borderRadius: "100px",
                    background: `${meta.color}18`,
                    border: `1px solid ${meta.color}30`,
                    color: meta.color,
                    fontSize: "11px", fontWeight: 700,
                  }}>
                    {meta.label}
                  </span>
                  <span style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>
                    {milestone.title}
                  </span>
                </div>

                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {milestone.tasks.map((task, ti) => (
                    <li key={ti} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                      <div style={{
                        width: 18, height: 18,
                        borderRadius: "5px",
                        border: `1.5px solid ${meta.color}50`,
                        flexShrink: 0, marginTop: "1px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <div style={{
                          width: 8, height: 8,
                          borderRadius: "2px",
                          background: meta.gradient,
                          opacity: 0.5,
                        }} />
                      </div>
                      <span style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                        {task}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
