"use client";

import { HealthScore } from "@/lib/types";

const SCORE_DIMS = [
  { key: "market_score", label: "Market", color: "#3b82f6" },
  { key: "competition_score", label: "Competition", color: "#10b981" },
  { key: "innovation_score", label: "Innovation", color: "#8b5cf6" },
  { key: "scalability_score", label: "Scalability", color: "#06b6d4" },
  { key: "monetization_score", label: "Monetization", color: "#f59e0b" },
  { key: "execution_complexity_score", label: "Execution", color: "#f43f5e" },
] as const;

function getScoreColor(score: number): string {
  if (score >= 75) return "#10b981";
  if (score >= 55) return "#f59e0b";
  return "#f43f5e";
}

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <div style={{ position: "relative", width: 140, height: 140 }}>
      <svg width="140" height="140" viewBox="0 0 140 140" className="score-ring-svg">
        {/* Track */}
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="10"
        />
        {/* Fill */}
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 70 70)"
          style={{
            filter: `drop-shadow(0 0 8px ${color}60)`,
            transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
      </svg>
      {/* Center text */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <span style={{
          fontSize: "32px", fontWeight: 800,
          color,
          fontFamily: "'Space Grotesk', sans-serif",
          lineHeight: 1,
        }}>
          {score}
        </span>
        <span style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
          / 100
        </span>
      </div>
    </div>
  );
}

function MiniBar({ score, color }: { score: number; color: string }) {
  return (
    <div style={{ width: "100%", height: 5, background: "rgba(255,255,255,0.06)", borderRadius: "100px", overflow: "hidden" }}>
      <div style={{
        height: "100%",
        width: `${score}%`,
        background: color,
        borderRadius: "100px",
        boxShadow: `0 0 6px ${color}60`,
        transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)",
      }} />
    </div>
  );
}

export default function ScoreCard({ score }: { score: HealthScore }) {
  return (
    <div className="glass-card" style={{ padding: "32px" }}>
      <div style={{ marginBottom: "28px" }}>
        <p className="section-label" style={{ marginBottom: "8px" }}>Startup Health Score</p>
        <h2 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-primary)" }}>
          Overall Performance
        </h2>
      </div>

      {/* Main ring + summary */}
      <div style={{
        display: "flex", gap: "32px", alignItems: "center",
        marginBottom: "32px", flexWrap: "wrap",
      }}>
        <ScoreRing score={score.overall_score} />
        <div style={{ flex: 1, minWidth: "200px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            padding: "6px 14px", borderRadius: "100px",
            background: `${getScoreColor(score.overall_score)}18`,
            border: `1px solid ${getScoreColor(score.overall_score)}30`,
            marginBottom: "12px",
          }}>
            <span style={{ fontSize: "18px" }}>
              {score.overall_score >= 75 ? "🚀" : score.overall_score >= 55 ? "⚡" : "⚠️"}
            </span>
            <span style={{ fontSize: "13px", fontWeight: 700, color: getScoreColor(score.overall_score) }}>
              {score.overall_score >= 75 ? "Strong Startup" : score.overall_score >= 55 ? "Promising" : "High Risk"}
            </span>
          </div>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
            {score.summary}
          </p>
        </div>
      </div>

      {/* Dimension bars */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        {SCORE_DIMS.map(({ key, label, color }) => {
          const val = score[key as keyof HealthScore] as number;
          return (
            <div key={key}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: 500 }}>
                  {label}
                </span>
                <span style={{ fontSize: "12px", fontWeight: 700, color }}>
                  {val}
                </span>
              </div>
              <MiniBar score={val} color={color} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
