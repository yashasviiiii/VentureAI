"use client";

const AGENT_META: Record<string, { label: string; icon: string; color: string }> = {
  crawler: { label: "Web Crawler", icon: "🌐", color: "#06b6d4" },
  idea_prep: { label: "Idea Enrichment", icon: "💡", color: "#8b5cf6" },
  industry_classifier: { label: "Industry Classifier", icon: "🏭", color: "#3b82f6" },
  business_model: { label: "Business Model", icon: "💼", color: "#f59e0b" },
  competitor_discovery: { label: "Competitor Discovery", icon: "🔎", color: "#f43f5e" },
  market_opportunity: { label: "Market Research", icon: "📊", color: "#10b981" },
  swot: { label: "SWOT Analysis", icon: "⚡", color: "#a78bfa" },
  investor: { label: "Investor Analysis", icon: "💰", color: "#fbbf24" },
  score_calculator: { label: "Health Score", icon: "🏆", color: "#34d399" },
  report_generator: { label: "Report Generation", icon: "📝", color: "#60a5fa" },
};

const AGENT_ORDER = [
  "crawler", "idea_prep", "industry_classifier", "business_model",
  "competitor_discovery", "market_opportunity", "swot", "investor",
  "score_calculator", "report_generator",
];

interface ProgressItem {
  agent: string;
  message: string;
}

export default function AnalysisProgress({ progress }: { progress: ProgressItem[] }) {
  const completedAgents = new Set(progress.map((p) => p.agent));
  const lastAgent = progress.length > 0 ? progress[progress.length - 1].agent : null;

  const completionPercent = Math.min(
    Math.round((completedAgents.size / AGENT_ORDER.length) * 100),
    95
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Progress bar */}
      <div>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px"
        }}>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: 500 }}>
            Analysis Progress
          </span>
          <span style={{ fontSize: "13px", color: "var(--accent-blue)", fontWeight: 700 }}>
            {completionPercent}%
          </span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${completionPercent}%` }} />
        </div>
      </div>

      {/* Agent steps */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {AGENT_ORDER.map((agentKey) => {
          const meta = AGENT_META[agentKey];
          const isDone = completedAgents.has(agentKey);
          const isActive = agentKey === lastAgent && !isDone;
          const agentProgress = progress.filter((p) => p.agent === agentKey);
          const lastMsg = agentProgress[agentProgress.length - 1]?.message;

          return (
            <div
              key={agentKey}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 14px",
                borderRadius: "10px",
                background: isDone
                  ? `rgba(16, 185, 129, 0.06)`
                  : isActive
                  ? `rgba(59, 130, 246, 0.08)`
                  : "transparent",
                border: `1px solid ${isDone
                  ? "rgba(16, 185, 129, 0.15)"
                  : isActive
                  ? "rgba(59, 130, 246, 0.2)"
                  : "transparent"}`,
                transition: "all 0.3s",
                opacity: !isDone && !isActive && lastAgent !== null
                  ? AGENT_ORDER.indexOf(agentKey) < AGENT_ORDER.indexOf(lastAgent!)
                    ? 1
                    : 0.4
                  : 1,
              }}
            >
              {/* Status icon */}
              <div style={{
                width: 28, height: 28,
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
                background: isDone
                  ? "rgba(16, 185, 129, 0.2)"
                  : isActive
                  ? "rgba(59, 130, 246, 0.2)"
                  : "rgba(255,255,255,0.04)",
                fontSize: "12px",
              }}>
                {isDone ? "✓" : isActive ? (
                  <span style={{
                    width: 10, height: 10,
                    border: "2px solid rgba(255,255,255,0.2)",
                    borderTopColor: "var(--accent-blue)",
                    borderRadius: "50%",
                    display: "inline-block",
                    animation: "spin-slow 0.8s linear infinite",
                  }} />
                ) : <span style={{ fontSize: "10px" }}>{meta?.icon || "○"}</span>}
              </div>

              {/* Label and message */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: isDone
                    ? "#34d399"
                    : isActive
                    ? "var(--text-primary)"
                    : "var(--text-muted)",
                }}>
                  {meta?.icon} {meta?.label || agentKey}
                </div>
                {lastMsg && (
                  <div style={{
                    fontSize: "11px",
                    color: "var(--text-muted)",
                    marginTop: "2px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>
                    {lastMsg}
                  </div>
                )}
              </div>

              {/* Done badge */}
              {isDone && (
                <span style={{
                  fontSize: "11px", color: "#34d399",
                  background: "rgba(16,185,129,0.1)",
                  padding: "2px 8px", borderRadius: "100px",
                  flexShrink: 0,
                }}>
                  Done
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
