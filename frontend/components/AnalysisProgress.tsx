"use client";

import { useEffect, useState, useRef } from "react";

// Agent metadata + graph topology
const AGENTS = [
  { key: "crawler",              label: "Web Crawler",        icon: "🌐", color: "#06b6d4" },
  { key: "idea_prep",            label: "Idea Enrichment",    icon: "💡", color: "#8b5cf6" },
  { key: "industry_classifier",  label: "Industry",           icon: "🏭", color: "#3b82f6" },
  { key: "business_model",       label: "Business Model",     icon: "💼", color: "#f59e0b" },
  { key: "competitor_discovery", label: "Competitors",        icon: "🔎", color: "#f43f5e" },
  { key: "market_opportunity",   label: "Market Research",    icon: "📊", color: "#10b981" },
  { key: "swot",                 label: "SWOT",               icon: "⚡", color: "#a78bfa" },
  { key: "investor",             label: "Investor",           icon: "💰", color: "#fbbf24" },
  { key: "challenge_analyst",    label: "Risk Analysis",      icon: "🔥", color: "#fb7185" },
  { key: "score_calculator",     label: "Health Score",       icon: "🏆", color: "#34d399" },
  { key: "report_generator",     label: "Report",             icon: "📝", color: "#60a5fa" },
];

// Branching layout: crawler/idea_prep → converge → linear chain
// Returns {x,y} in a 480×340 canvas
function getNodePosition(index: number, total: number): { x: number; y: number } {
  // Nodes 0 (crawler) and 1 (idea_prep) branch at start
  if (index === 0) return { x: 80, y: 90 };
  if (index === 1) return { x: 80, y: 250 };

  // Nodes 2-9: horizontal chain after merge, two rows
  const chainIdx = index - 2; // 0..7
  const cols = 4;
  const col = chainIdx % cols;
  const row = Math.floor(chainIdx / cols);
  const startX = 200;
  const colSpan = 265;
  const rowY = row === 0 ? 90 : 250;
  return { x: startX + col * colSpan, y: rowY };
}

// SVG canvas size
const W = 1280;
const H = 360;

// Edges: which node connects to which (by index in AGENTS array)
const EDGES = [
  [0, 2], [1, 2],                  // crawler & idea_prep → industry_classifier
  [2, 3], [3, 4], [4, 5], [5, 6],  // linear chain row 1
  [6, 7],                          // swot → investor (row break)
  [7, 8], [8, 9], [9, 10],         // investor → challenge → score → report
];

interface ProgressItem {
  agent: string;
  message: string;
}

interface NodeState {
  status: "idle" | "active" | "done";
  elapsed?: number;
}

function useNodeStates(progress: ProgressItem[]) {
  const [states, setStates] = useState<Record<string, NodeState>>({});
  const startTimes = useRef<Record<string, number>>({});
  const [tick, setTick] = useState(0);

  // Tick every second to update elapsed times
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const newStates: Record<string, NodeState> = { ...states };
    const completedKeys = new Set(progress.map(p => p.agent));

    AGENTS.forEach(({ key }) => {
      const isCompleted = completedKeys.has(key);
      // Find if it's the "active" one: last progress event's agent if not done
      const lastProgress = progress[progress.length - 1];
      const isActive = lastProgress?.agent === key && !isCompleted;

      if (isCompleted && newStates[key]?.status !== "done") {
        newStates[key] = {
          status: "done",
          elapsed: startTimes.current[key]
            ? Math.round((Date.now() - startTimes.current[key]) / 1000)
            : undefined,
        };
      } else if (isActive && newStates[key]?.status !== "active") {
        newStates[key] = { status: "active" };
        startTimes.current[key] = Date.now();
      } else if (!isCompleted && !isActive && !newStates[key]) {
        newStates[key] = { status: "idle" };
      }
    });

    setStates(newStates);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, tick]);

  return states;
}

// Animated data packet that travels along an edge
function DataPacket({ x1, y1, x2, y2, color, delay }: { x1: number; y1: number; x2: number; y2: number; color: string; delay: number }) {
  return (
    <circle r="4" fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }}>
      <animateMotion
        dur="1.6s"
        repeatCount="indefinite"
        begin={`${delay}s`}
        path={`M ${x1} ${y1} L ${x2} ${y2}`}
      />
    </circle>
  );
}

export default function AnalysisProgress({ progress }: { progress: ProgressItem[] }) {
  const nodeStates = useNodeStates(progress);
  const positions = AGENTS.map((_, i) => getNodePosition(i, AGENTS.length));

  const completedCount = Object.values(nodeStates).filter(s => s.status === "done").length ?? 0;
  const completedSet = new Set(progress.map(p => p.agent));
  const completedCountReal = AGENTS.filter(a => completedSet.has(a.key)).length;
  const pct = Math.min(Math.round((completedCountReal / AGENTS.length) * 100), 95);

  const lastMsg = progress[progress.length - 1]?.message ?? "";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* Header */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: 500 }}>
            Agent Pipeline Progress
          </span>
          <span style={{ fontSize: "13px", color: "var(--accent-blue)", fontWeight: 700 }}>{pct}%</span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        {lastMsg && (
          <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "8px", lineHeight: 1.4 }}>
            {lastMsg}
          </p>
        )}
      </div>

      {/* Agent Flow Graph */}
      <div
        style={{
          background: "rgba(7, 11, 20, 0.6)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "16px",
          padding: "16px",
          overflowX: "auto",
        }}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          style={{ minWidth: "480px", display: "block" }}
        >
          {/* Edge lines */}
          {EDGES.map(([from, to], ei) => {
            const p1 = positions[from];
            const p2 = positions[to];
            const fromDone = completedSet.has(AGENTS[from].key);
            const color = fromDone ? AGENTS[from].color : "rgba(255,255,255,0.08)";
            return (
              <g key={ei}>
                <line
                  x1={p1.x + 44} y1={p1.y + 44}
                  x2={p2.x + 44} y2={p2.y + 44}
                  stroke={color}
                  strokeWidth={fromDone ? 2 : 1}
                  strokeDasharray={fromDone ? "none" : "6 4"}
                  style={{ transition: "stroke 0.5s, stroke-width 0.5s" }}
                />
                {/* Animated packet on active edges */}
                {fromDone && (
                  <DataPacket
                    x1={p1.x + 44} y1={p1.y + 44}
                    x2={p2.x + 44} y2={p2.y + 44}
                    color={AGENTS[from].color}
                    delay={ei * 0.18}
                  />
                )}
              </g>
            );
          })}

          {/* Agent nodes */}
          {AGENTS.map((agent, i) => {
            const pos = positions[i];
            const ns = nodeStates[agent.key];
            const status = ns?.status ?? "idle";
            const isDone = status === "done";
            const isActive = status === "active";

            const bgColor = isDone
              ? `${agent.color}22`
              : isActive
              ? "rgba(59,130,246,0.12)"
              : "rgba(255,255,255,0.02)";
            const strokeColor = isDone
              ? agent.color
              : isActive
              ? "#3b82f6"
              : "rgba(255,255,255,0.1)";
            const strokeWidth = isDone || isActive ? 2 : 1;

            return (
              <g key={agent.key} transform={`translate(${pos.x}, ${pos.y})`}>
                {/* Glow ring for active */}
                {isActive && (
                  <rect
                    x="-4" y="-4" width="96" height="96"
                    rx="22"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    opacity="0.4"
                    style={{ animation: "pulse-glow-node 1.5s ease-in-out infinite" }}
                  />
                )}

                {/* Node card */}
                <rect
                  x="0" y="0" width="88" height="88"
                  rx="18"
                  fill={bgColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  style={{
                    filter: isDone ? `drop-shadow(0 0 8px ${agent.color}40)` : "none",
                    transition: "all 0.4s",
                  }}
                />

                {/* Status indicator dot */}
                <circle
                  cx="74" cy="14"
                  r="5"
                  fill={isDone ? "#10b981" : isActive ? "#3b82f6" : "rgba(255,255,255,0.15)"}
                  style={{ transition: "fill 0.3s" }}
                />
                {isActive && (
                  <circle cx="74" cy="14" r="5" fill="none" stroke="#3b82f6" strokeWidth="2" opacity="0.6">
                    <animate attributeName="r" values="5;10;5" dur="1.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.6;0;0.6" dur="1.2s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Icon */}
                <text x="44" y="46" textAnchor="middle" fontSize="22" style={{ userSelect: "none" }}>
                  {agent.icon}
                </text>

                {/* Done checkmark overlay */}
                {isDone && (
                  <text x="44" y="26" textAnchor="middle" fontSize="12" fill="#10b981" fontWeight="700">
                    ✓
                  </text>
                )}

                {/* Label */}
                <text
                  x="44" y="72"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontFamily="Inter, sans-serif"
                  fontWeight={isDone || isActive ? "700" : "500"}
                  fill={isDone ? agent.color : isActive ? "#93c5fd" : "rgba(255,255,255,0.35)"}
                  style={{ transition: "fill 0.3s" }}
                >
                  {agent.label}
                </text>

                {/* Elapsed time badge for done nodes */}
                {isDone && ns?.elapsed && (
                  <text
                    x="44" y="84"
                    textAnchor="middle"
                    fontSize="8"
                    fontFamily="Inter, sans-serif"
                    fill="rgba(255,255,255,0.3)"
                  >
                    {ns.elapsed}s
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", paddingLeft: "4px" }}>
        {[
          { color: "#10b981", label: "Completed" },
          { color: "#3b82f6", label: "Running" },
          { color: "rgba(255,255,255,0.15)", label: "Queued" },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: "7px" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
            <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
