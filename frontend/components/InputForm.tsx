"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startAnalysis } from "@/lib/api";
import { AnalysisMode } from "@/lib/types";

const EXAMPLE_IDEAS = [
  "AI platform that converts college lecture recordings into personalized notes, quizzes, and revision plans",
  "Marketplace connecting freelance nurses with healthcare facilities for shift-based work",
  "B2B SaaS tool that automatically generates legal contracts using AI for small businesses",
];

export default function InputForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AnalysisMode>("idea");
  const [url, setUrl] = useState("");
  const [idea, setIdea] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "url" && !url.trim()) {
      setError("Please enter a company website URL");
      return;
    }
    if (mode === "idea" && !idea.trim()) {
      setError("Please describe your startup idea");
      return;
    }

    setLoading(true);
    try {
      const { id } = await startAnalysis({
        mode,
        url: mode === "url" ? url.trim() : undefined,
        idea: mode === "idea" ? idea.trim() : undefined,
        startup_name: name.trim() || undefined,
      });
      router.push(`/analyze/${id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to start analysis. Is the backend running?");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Mode Toggle */}
      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn ${mode === "idea" ? "active" : ""}`}
          onClick={() => setMode("idea")}
        >
          💡 Startup Idea
        </button>
        <button
          type="button"
          className={`tab-btn ${mode === "url" ? "active" : ""}`}
          onClick={() => setMode("url")}
        >
          🌐 Existing Company
        </button>
      </div>

      {/* Inputs */}
      {mode === "url" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>
            Company Website URL
          </label>
          <input
            className="input-field"
            type="url"
            placeholder="https://notion.so"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            id="company-url"
          />
          <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            We&apos;ll crawl the website and extract company information automatically
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>
              Startup Name <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              className="input-field"
              type="text"
              placeholder="e.g. LectureAI"
              value={name}
              onChange={(e) => setName(e.target.value)}
              id="startup-name"
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)" }}>
              Describe Your Startup Idea
            </label>
            <textarea
              className="input-field"
              placeholder="Describe what your startup does, who it serves, and the problem it solves..."
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              rows={5}
              id="startup-idea"
            />
          </div>

          {/* Quick examples */}
          <div>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "8px" }}>
              Try an example:
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {EXAMPLE_IDEAS.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIdea(ex)}
                  style={{
                    background: "rgba(59, 130, 246, 0.05)",
                    border: "1px solid rgba(59, 130, 246, 0.15)",
                    borderRadius: "8px",
                    padding: "8px 12px",
                    textAlign: "left",
                    color: "var(--text-secondary)",
                    fontSize: "12px",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    lineHeight: "1.4",
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLButtonElement).style.borderColor = "rgba(59, 130, 246, 0.4)";
                    (e.target as HTMLButtonElement).style.color = "var(--text-primary)";
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLButtonElement).style.borderColor = "rgba(59, 130, 246, 0.15)";
                    (e.target as HTMLButtonElement).style.color = "var(--text-secondary)";
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div style={{
          background: "rgba(244, 63, 94, 0.1)",
          border: "1px solid rgba(244, 63, 94, 0.3)",
          borderRadius: "10px",
          padding: "12px 16px",
          color: "#fb7185",
          fontSize: "14px",
        }}>
          ⚠️ {error}
        </div>
      )}

      <button
        type="submit"
        className="btn-primary"
        disabled={loading}
        id="analyze-btn"
        style={{ width: "100%", fontSize: "16px", padding: "16px" }}
      >
        {loading ? (
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
            <span style={{
              width: 18, height: 18,
              border: "2px solid rgba(255,255,255,0.3)",
              borderTopColor: "white",
              borderRadius: "50%",
              display: "inline-block",
              animation: "spin-slow 0.8s linear infinite",
            }} />
            Starting Analysis...
          </span>
        ) : (
          `🚀 Analyze ${mode === "url" ? "Company" : "Startup Idea"}`
        )}
      </button>
    </form>
  );
}
