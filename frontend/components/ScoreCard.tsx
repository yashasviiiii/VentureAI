"use client";

import { useEffect, useRef, useState } from "react";
import { HealthScore } from "@/lib/types";

const SCORE_DIMS = [
  { key: "market", label: "Market Opportunity", color: "#3b82f6", labelShort: "Market" },
  { key: "competition", label: "Defensibility & Competition", color: "#10b981", labelShort: "Competition" },
  { key: "innovation", label: "Innovation & Moat", color: "#8b5cf6", labelShort: "Innovation" },
  { key: "scalability", label: "Scalability Economics", color: "#06b6d4", labelShort: "Scalability" },
  { key: "monetization", label: "Monetization clarity", color: "#f59e0b", labelShort: "Monetize" },
  { key: "execution_complexity", label: "Execution & Risk complexity", color: "#f43f5e", labelShort: "Execution" },
] as const;

/** Coerce null | undefined | NaN to 0 so SVG never gets NaN attributes */
function safeNum(v: unknown): number {
  const n = Number(v);
  return isFinite(n) ? n : 0;
}

function getScoreColor(score: number): string {
  if (score >= 75) return "#10b981";
  if (score >= 55) return "#f59e0b";
  return "#f43f5e";
}

function getQualitativeLabel(key: string, score: number): string {
  if (key === "competition") {
    if (score >= 75) return "Defensible (Low Pressure)";
    if (score >= 55) return "Moderate Competition";
    return "High Competitive Pressure";
  }
  if (key === "execution_complexity") {
    if (score >= 75) return "Low Risk / Simple";
    if (score >= 55) return "Moderate Execution Risk";
    return "High Complexity & Risk";
  }
  if (key === "market") {
    if (score >= 75) return "Large / High Growth";
    if (score >= 55) return "Niche / Steady Growth";
    return "Restricted / High Barriers";
  }
  if (score >= 75) return "Strong / Optimized";
  if (score >= 55) return "Standard / Unproven";
  return "Weak / High Risk";
}

// ── Radar Chart ────────────────────────────────────────────────────────────
function RadarChart({ score }: { score: HealthScore }) {
  const [animated, setAnimated] = useState(false);
  const [tooltip, setTooltip] = useState<{ label: string; value: number; x: number; y: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 95;
  const levels = 5;
  const n = SCORE_DIMS.length;
  const angleStep = (2 * Math.PI) / n;

  const angle = (i: number) => -Math.PI / 2 + i * angleStep;

  const toXY = (r: number, i: number) => ({
    x: cx + r * Math.cos(angle(i)),
    y: cy + r * Math.sin(angle(i)),
  });

  // Grid polygons
  const gridPolygons = Array.from({ length: levels }, (_, lvl) => {
    const r = (maxR / levels) * (lvl + 1);
    const pts = SCORE_DIMS.map((_, i) => {
      const p = toXY(r, i);
      return `${p.x},${p.y}`;
    }).join(" ");
    return pts;
  });

  // Data polygon — mapping to support both rich nested object and legacy fallback keys
  const values = SCORE_DIMS.map(({ key }) => {
    const dimData = score[key as keyof HealthScore] as any;
    const val = dimData?.score !== undefined ? dimData.score : score[`${key}_score` as keyof HealthScore];
    return safeNum(val) / 100;
  });
  
  const dataPoints = values.map((v, i) => toXY(animated ? v * maxR : 0, i));
  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  // Label positions (slightly further out)
  const labelOffset = maxR + 22;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ overflow: "visible" }}
      >
        {/* Grid rings */}
        {gridPolygons.map((pts, lvl) => (
          <polygon
            key={lvl}
            points={pts}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
        ))}

        {/* Axis spokes */}
        {SCORE_DIMS.map((_, i) => {
          const outer = toXY(maxR, i);
          return (
            <line
              key={i}
              x1={cx} y1={cy}
              x2={outer.x} y2={outer.y}
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />
          );
        })}

        {/* Data fill polygon */}
        <polygon
          points={dataPolygon}
          fill="rgba(59, 130, 246, 0.15)"
          stroke="rgba(59, 130, 246, 0.7)"
          strokeWidth="2"
          strokeLinejoin="round"
          style={{
            filter: "drop-shadow(0 0 8px rgba(59,130,246,0.4))",
            transition: "all 1.2s cubic-bezier(0.4,0,0.2,1)",
          }}
        />

        {/* Vertex dots */}
        {dataPoints.map((p, i) => {
          const dim = SCORE_DIMS[i];
          const dimData = score[dim.key as keyof HealthScore] as any;
          const val = safeNum(dimData?.score !== undefined ? dimData.score : score[`${dim.key}_score` as keyof HealthScore]);
          const safeCx = isFinite(p.x) ? p.x : 0;
          const safeCy = isFinite(p.y) ? p.y : 0;
          return (
            <circle
              key={i}
              cx={safeCx}
              cy={safeCy}
              r={5}
              fill={dim.color}
              stroke="rgba(0,0,0,0.5)"
              strokeWidth="1.5"
              style={{
                cursor: "pointer",
                filter: `drop-shadow(0 0 5px ${dim.color}80)`,
                transition: `cx 1.2s cubic-bezier(0.4,0,0.2,1), cy 1.2s cubic-bezier(0.4,0,0.2,1)`,
              }}
              onMouseEnter={() => {
                const svgRect = svgRef.current?.getBoundingClientRect();
                if (!svgRect) return;
                setTooltip({
                  label: dim.labelShort,
                  value: val,
                  x: safeCx * (svgRect.width / size),
                  y: safeCy * (svgRect.height / size),
                });
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          );
        })}

        {/* Axis labels */}
        {SCORE_DIMS.map((dim, i) => {
          const lp = toXY(labelOffset, i);
          const dimData = score[dim.key as keyof HealthScore] as any;
          const val = safeNum(dimData?.score !== undefined ? dimData.score : score[`${dim.key}_score` as keyof HealthScore]);
          const anchor =
            lp.x < cx - 4 ? "end" : lp.x > cx + 4 ? "start" : "middle";
          return (
            <g key={i}>
              <text
                x={isFinite(lp.x) ? lp.x : 0}
                y={isFinite(lp.y) ? lp.y - 4 : 0}
                textAnchor={anchor}
                fill="var(--text-muted)"
                fontSize="10"
                fontFamily="Inter, sans-serif"
                fontWeight="600"
                letterSpacing="0.04em"
              >
                {dim.labelShort.toUpperCase()}
              </text>
              <text
                x={isFinite(lp.x) ? lp.x : 0}
                y={isFinite(lp.y) ? lp.y + 10 : 0}
                textAnchor={anchor}
                fill={dim.color}
                fontSize="11"
                fontFamily="Space Grotesk, sans-serif"
                fontWeight="700"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Center dot */}
        <circle cx={cx} cy={cy} r={3} fill="rgba(59,130,246,0.6)" />
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          style={{
            position: "absolute",
            left: tooltip.x + 12,
            top: tooltip.y - 16,
            background: "rgba(13, 21, 38, 0.95)",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            borderRadius: "8px",
            padding: "6px 12px",
            fontSize: "12px",
            fontWeight: 700,
            color: "var(--text-primary)",
            pointerEvents: "none",
            whiteSpace: "nowrap",
            zIndex: 10,
            backdropFilter: "blur(8px)",
          }}
        >
          {tooltip.label}: <span style={{ color: "#60a5fa" }}>{tooltip.value}</span>
          <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>/100</span>
        </div>
      )}
    </div>
  );
}

// ── Score Ring ──────────────────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <div style={{ position: "relative", width: 140, height: 140 }}>
      <svg width="140" height="140" viewBox="0 0 140 140" className="score-ring-svg">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 70 70)"
          style={{ filter: `drop-shadow(0 0 8px ${color}60)`, transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: "32px", fontWeight: 800, color, fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>/ 100</span>
      </div>
    </div>
  );
}

// ── Main Export ──────────────────────────────────────────────────────────────
export default function ScoreCard({ score }: { score: HealthScore }) {
  const [activeDimKey, setActiveDimKey] = useState<string | null>("market");
  
  const overall = safeNum(score?.overall_score);
  const color = getScoreColor(overall);
  const label = overall >= 75 ? "Strong Startup" : overall >= 55 ? "Promising" : "High Risk";
  const emoji = overall >= 75 ? "🚀" : overall >= 55 ? "⚡" : "⚠️";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      
      {/* Overview Score Card */}
      <div className="glass-card" style={{ padding: "32px" }}>
        <div style={{ marginBottom: "24px" }}>
          <p className="section-label" style={{ marginBottom: "6px" }}>Startup Health Score</p>
          <h2 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Space Grotesk', sans-serif" }}>Overall Performance</h2>
        </div>

        <div style={{ display: "flex", gap: "32px", alignItems: "center", flexWrap: "wrap" }}>
          {/* Score ring */}
          <ScoreRing score={overall} />
          
          <div style={{ flex: 1, minWidth: "220px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "8px",
                padding: "6px 14px", borderRadius: "100px",
                background: `${color}18`, border: `1px solid ${color}30`,
                marginBottom: "8px",
              }}>
                <span style={{ fontSize: "18px" }}>{emoji}</span>
                <span style={{ fontSize: "13px", fontWeight: 700, color }}>{label}</span>
              </div>
            </div>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>
              {score.summary || "Performance analysis loaded."}
            </p>
          </div>

          {/* Radar chart on the side */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>
            <RadarChart score={score} />
          </div>
        </div>
      </div>

      {/* Qualitative assessment details (Perplexity Style reasoning) */}
      <div className="glass-card" style={{ padding: "32px" }}>
        <div style={{ marginBottom: "20px" }}>
          <p className="section-label" style={{ marginBottom: "6px" }}>Evidence & Moat Assessment</p>
          <h3 style={{ fontSize: "20px", fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>
            Dimension-Level Assessments
          </h3>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "4px" }}>
            Select any dimension to view its qualitative reasoning, proof evidence, and pros/cons.
          </p>
        </div>

        {/* Tab row for score dimensions */}
        <div style={{
          display: "flex",
          background: "rgba(0, 0, 0, 0.2)",
          borderRadius: "10px",
          padding: "4px",
          gap: "4px",
          border: "1px solid var(--border)",
          overflowX: "auto",
          marginBottom: "24px",
        }}>
          {SCORE_DIMS.map((dim) => {
            const dimData = score[dim.key as keyof HealthScore] as any;
            const scoreVal = safeNum(dimData?.score !== undefined ? dimData.score : score[`${dim.key}_score` as keyof HealthScore]);
            const dimColor = getScoreColor(scoreVal);
            
            return (
              <button
                key={dim.key}
                onClick={() => setActiveDimKey(dim.key)}
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: "12px",
                  transition: "all 0.2s",
                  background: activeDimKey === dim.key ? "rgba(255, 255, 255, 0.05)" : "transparent",
                  borderLeft: activeDimKey === dim.key ? `3px solid ${dim.color}` : "3px solid transparent",
                  color: activeDimKey === dim.key ? "var(--text-primary)" : "var(--text-muted)",
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px"
                }}
              >
                <span>{dim.labelShort}</span>
                <span style={{ fontSize: "11px", fontWeight: 700, color: dimColor }}>
                  {scoreVal}
                </span>
              </button>
            );
          })}
        </div>

        {/* Details Panel for Selected Dimension */}
        {activeDimKey && (() => {
          const dimObj = SCORE_DIMS.find(d => d.key === activeDimKey);
          if (!dimObj) return null;
          
          const dimData = score[activeDimKey as keyof HealthScore] as any;
          const scoreVal = safeNum(dimData?.score !== undefined ? dimData.score : score[`${activeDimKey}_score` as keyof HealthScore]);
          const badgeColor = getScoreColor(scoreVal);
          
          const title = dimObj.label;
          const qualLabel = getQualitativeLabel(activeDimKey, scoreVal);
          
          const reason = dimData?.reason || "Reasoning detail compiling...";
          const evidence = dimData?.evidence || "Evidence benchmarks compilation under progress.";
          const pros = dimData?.pros || ["Growth opportunities aligned with sector tailwinds"];
          const cons = dimData?.cons || ["Relies heavily on continuous customer acquisition execution"];

          return (
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              animation: "fadeIn 0.2s ease-out"
            }}>
              
              {/* Header row */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", borderBottom: "1px solid var(--border)", paddingBottom: "16px" }}>
                <div>
                  <h4 style={{ fontSize: "16px", fontWeight: 700, margin: 0, color: "var(--text-primary)", fontFamily: "'Space Grotesk', sans-serif" }}>
                    {title}
                  </h4>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: "2px 0 0 0" }}>
                    Assessment metrics and evidence metrics.
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: badgeColor,
                    background: `${badgeColor}15`,
                    border: `1px solid ${badgeColor}30`,
                    padding: "6px 14px",
                    borderRadius: "100px",
                  }}>
                    {qualLabel}
                  </span>
                  <span style={{ fontSize: "16px", fontWeight: 800, color: badgeColor, fontFamily: "'Space Grotesk', sans-serif" }}>
                    {scoreVal}/100
                  </span>
                </div>
              </div>

              {/* Assessment copy */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "24px" }} className="grid-2">
                
                {/* Reasoning & Evidence */}
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div>
                    <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block", marginBottom: "6px", letterSpacing: "0.08em" }}>
                      💡 Assessment Reason
                    </span>
                    <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6", margin: 0 }}>
                      {reason}
                    </p>
                  </div>

                  <div style={{
                    background: "rgba(255, 255, 255, 0.02)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    borderRadius: "12px",
                    padding: "16px 18px",
                  }}>
                    <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", color: "var(--accent-blue)", display: "block", marginBottom: "6px", letterSpacing: "0.08em" }}>
                      📝 Evidence Used
                    </span>
                    <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", margin: 0, fontStyle: "italic" }}>
                      "{evidence}"
                    </p>
                  </div>
                </div>

                {/* Pros and Cons */}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div style={{ background: "rgba(16,185,129,0.03)", border: "1px solid rgba(16,185,129,0.1)", borderRadius: "12px", padding: "16px" }}>
                    <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--accent-emerald)", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      ✓ Advantages (Pros)
                    </span>
                    <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "12px", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "6px" }}>
                      {pros.map((pro: string, i: number) => (
                        <li key={i}>{pro}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ background: "rgba(244,63,94,0.03)", border: "1px solid rgba(244,63,94,0.1)", borderRadius: "12px", padding: "16px" }}>
                    <span style={{ fontSize: "10px", fontWeight: 700, color: "var(--accent-rose)", display: "block", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                      ⚠️ Risks (Cons)
                    </span>
                    <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "12px", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "6px" }}>
                      {cons.map((con: string, i: number) => (
                        <li key={i}>{con}</li>
                      ))}
                    </ul>
                  </div>
                </div>

              </div>

            </div>
          );
        })()}
      </div>

    </div>
  );
}
