"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAnalyses, AnalysisSummary } from "@/lib/api";

function getScoreColor(score: number | null): string {
  if (score === null) return "rgba(255,255,255,0.3)";
  if (score >= 75) return "#10b981";
  if (score >= 55) return "#f59e0b";
  return "#f43f5e";
}

function ScoreMini({ score }: { score: number | null }) {
  const color = getScoreColor(score);
  if (score === null) return <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>—</span>;

  const radius = 14;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;

  return (
    <div style={{ position: "relative", width: 40, height: 40 }}>
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r={radius} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="4" />
        <circle
          cx="20" cy="20" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 20 20)"
          style={{ filter: `drop-shadow(0 0 4px ${color}80)` }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "9px", fontWeight: 800, color,
        fontFamily: "'Space Grotesk', sans-serif",
      }}>
        {score}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { bg: string; color: string; label: string }> = {
    complete: { bg: "rgba(16,185,129,0.12)", color: "#34d399", label: "✓ Complete" },
    running:  { bg: "rgba(59,130,246,0.12)",  color: "#60a5fa", label: "⟳ Running" },
    error:    { bg: "rgba(244,63,94,0.12)",   color: "#fb7185", label: "✕ Error" },
  };
  const s = cfg[status] || { bg: "rgba(255,255,255,0.05)", color: "var(--text-muted)", label: status };
  return (
    <span style={{
      fontSize: "11px", fontWeight: 700,
      padding: "3px 10px", borderRadius: "100px",
      background: s.bg, color: s.color,
    }}>
      {s.label}
    </span>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: "20px", padding: "80px 20px", textAlign: "center",
    }}>
      <div style={{ fontSize: "64px", opacity: 0.4 }}>🔭</div>
      <div>
        <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>No analyses yet</h3>
        <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: 1.6, maxWidth: "360px" }}>
          Run your first startup analysis to see it here. Every analysis is saved automatically.
        </p>
      </div>
      <button className="btn-primary" onClick={onNew} id="history-new-btn">
        🚀 Analyze a Startup
      </button>
    </div>
  );
}

export default function HistoryPage() {
  const router = useRouter();
  const [items, setItems] = useState<AnalysisSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getAnalyses(50)
      .then(({ items }) => setItems(items))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((item) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      (item.startup_name ?? "").toLowerCase().includes(q) ||
      (item.industry ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "24px 16px 80px 16px",
      position: "relative", zIndex: 1,
    }}>
      {/* Header */}
      <header style={{
        width: "100%", maxWidth: "1100px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        paddingBottom: "28px",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        marginBottom: "40px",
        flexWrap: "wrap", gap: "16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            className="btn-ghost"
            onClick={() => router.push("/")}
            style={{ padding: "8px 14px" }}
          >
            ← Home
          </button>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "22px" }}>🗂️</span>
              <h1 style={{
                fontSize: "22px", fontWeight: 800,
                fontFamily: "'Space Grotesk', sans-serif",
                letterSpacing: "-0.03em",
              }} className="gradient-text">
                Analysis History
              </h1>
            </div>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "2px" }}>
              {items.length} saved {items.length === 1 ? "analysis" : "analyses"}
            </p>
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={() => router.push("/")}
          id="history-new-analysis-btn"
          style={{ padding: "12px 24px", fontSize: "14px" }}
        >
          + New Analysis
        </button>
      </header>

      <main style={{ width: "100%", maxWidth: "1100px", display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Search bar */}
        {items.length > 0 && (
          <div style={{ position: "relative" }}>
            <input
              className="input-field"
              placeholder="🔍  Search by startup name or industry…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="history-search"
              style={{ paddingLeft: "20px", fontSize: "14px" }}
            />
          </div>
        )}

        {/* States */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
            <div style={{
              width: 32, height: 32,
              border: "3px solid rgba(59,130,246,0.15)",
              borderTopColor: "var(--accent-blue)",
              borderRadius: "50%",
              animation: "spin-slow 0.8s linear infinite",
            }} />
          </div>
        )}

        {error && (
          <div style={{
            background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.25)",
            borderRadius: "12px", padding: "20px 24px", color: "#fb7185", fontSize: "14px",
          }}>
            ⚠️ {error} — is the backend running at localhost:8000?
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <EmptyState onNew={() => router.push("/")} />
        )}

        {!loading && filtered.length === 0 && searchQuery && (
          <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)", fontSize: "14px" }}>
            No analyses match &quot;{searchQuery}&quot;
          </div>
        )}

        {/* Cards grid */}
        {!loading && filtered.length > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "16px",
          }}>
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => item.status === "complete" && router.push(`/analyze/${item.id}`)}
                style={{
                  background: "rgba(13,21,38,0.7)",
                  border: "1px solid var(--border)",
                  borderRadius: "16px",
                  padding: "24px",
                  cursor: item.status === "complete" ? "pointer" : "default",
                  transition: "border-color 0.2s, transform 0.2s, box-shadow 0.2s",
                  display: "flex", flexDirection: "column", gap: "16px",
                }}
                onMouseEnter={(e) => {
                  if (item.status !== "complete") return;
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "rgba(99,179,237,0.3)";
                  el.style.transform = "translateY(-2px)";
                  el.style.boxShadow = "0 8px 32px rgba(59,130,246,0.15)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "var(--border)";
                  el.style.transform = "translateY(0)";
                  el.style.boxShadow = "none";
                }}
              >
                {/* Top row: score ring + name */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
                  <ScoreMini score={item.overall_score} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{
                      fontSize: "15px", fontWeight: 700,
                      color: "var(--text-primary)",
                      fontFamily: "'Space Grotesk', sans-serif",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      marginBottom: "4px",
                    }}>
                      {item.startup_name || "Unnamed Startup"}
                    </h3>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <StatusBadge status={item.status} />
                      <span style={{
                        fontSize: "11px", fontWeight: 600,
                        padding: "3px 10px", borderRadius: "100px",
                        background: item.mode === "url"
                          ? "rgba(59,130,246,0.12)"
                          : "rgba(139,92,246,0.12)",
                        color: item.mode === "url" ? "#60a5fa" : "#a78bfa",
                      }}>
                        {item.mode === "url" ? "🌐 URL" : "💡 Idea"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Meta row */}
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  paddingTop: "12px", borderTop: "1px solid rgba(255,255,255,0.04)",
                }}>
                  <div>
                    {item.industry && (
                      <span style={{
                        fontSize: "11px", color: "var(--text-muted)",
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        padding: "3px 10px", borderRadius: "100px",
                      }}>
                        {item.industry}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                    {new Date(item.created_at).toLocaleDateString(undefined, {
                      month: "short", day: "numeric", year: "numeric",
                    })}
                  </span>
                </div>

                {/* CTA for complete */}
                {item.status === "complete" && (
                  <div style={{
                    fontSize: "12px", color: "var(--accent-blue)", fontWeight: 600,
                    display: "flex", alignItems: "center", gap: "4px",
                  }}>
                    View full report →
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
