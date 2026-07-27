"use client";
import { useRouter } from "next/navigation";
import InputForm from "@/components/InputForm";

const AGENT_HIGHLIGHTS = [
  { icon: "🏷️", name: "Industry Classifier", desc: "Maps vertical segmentation, ICPs, and target audience niches." },
  { icon: "💼", name: "Business Model Canvas", desc: "Deconstructs revenue models, monetization paths, and acquisition loops." },
  { icon: "🔍", name: "Competitor Discovery", desc: "Scours the web to benchmark direct and indirect alternatives." },
  { icon: "📊", name: "Market Opportunity", desc: "Estimates TAM, SAM, SOM and evaluates high-growth industry tailwinds." },
  { icon: "⚔️", name: "SWOT Assessor", desc: "Diagnoses capabilities, internal vulnerabilities, and market threats." },
  { icon: "📝", name: "Investment Committee", desc: "Synthesizes defensibility, risk mitigation, and exit strategy recommendations." },
];

export default function Home() {
  const router = useRouter();
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "24px 16px 80px 16px",
      position: "relative",
      zIndex: 1,
    }}>
      {/* Top Header/Navigation */}
      <header style={{
        width: "100%",
        maxWidth: "1200px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "20px 0 40px 0",
        borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "24px" }}>🔍</span>
          <span style={{
            fontSize: "20px",
            fontWeight: 800,
            fontFamily: "'Space Grotesk', sans-serif",
            letterSpacing: "-0.03em"
          }} className="gradient-text">
            VentureLens AI
          </span>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            className="btn-ghost"
            onClick={() => router.push("/history")}
            id="nav-history-btn"
            style={{ display: "flex", alignItems: "center", gap: "6px" }}
          >
            <span>🗂️</span><span>History</span>
          </button>
          <a
            href="https://github.com/yashasviiiii/VentureAI"
            target="_blank"
            rel="noreferrer"
            className="btn-ghost"
            style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "8px" }}
          >
            <span>GitHub</span>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        width: "100%",
        maxWidth: "1200px",
        display: "grid",
        gridTemplateColumns: "1.2fr 1fr",
        gap: "48px",
        marginTop: "64px",
        alignItems: "center"
      }} className="grid-2">
        
        {/* Left Hand: Hero Copy & Agents List */}
        <div className="animate-fade-up" style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(59, 130, 246, 0.1)",
            border: "1px solid rgba(59, 130, 246, 0.2)",
            borderRadius: "100px",
            padding: "6px 14px",
            width: "fit-content"
          }}>
            <span style={{ fontSize: "14px" }}>🤖</span>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--accent-blue)" }}>
              Multi-Agent Intelligence Network
            </span>
          </div>

          <h1 style={{
            fontSize: "clamp(32px, 5vw, 48px)",
            fontWeight: 800,
            lineHeight: "1.15",
            color: "var(--text-primary)"
          }}>
            Instantly evaluate startups with <span className="gradient-text-cyan">AI Agents</span>
          </h1>

          <p style={{
            fontSize: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
            maxWidth: "540px"
          }}>
            Submit a company website or describe a new startup idea. Our autonomous LLM agents will crawl, research, model, and assess viability to build a comprehensive investment-ready memorandum.
          </p>

          {/* Grid of Agent Nodes */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
            marginTop: "12px"
          }} className="grid-2">
            {AGENT_HIGHLIGHTS.map((agent, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  padding: "16px",
                  display: "flex",
                  gap: "12px"
                }}
              >
                <div style={{ fontSize: "20px", marginTop: "2px" }}>{agent.icon}</div>
                <div>
                  <h3 style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>
                    {agent.name}
                  </h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: "1.4" }}>
                    {agent.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Hand: Interactive Form */}
        <div className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <div className="glass-card" style={{ padding: "40px" }}>
            <h2 style={{
              fontSize: "20px",
              fontWeight: 700,
              marginBottom: "6px",
              fontFamily: "'Space Grotesk', sans-serif"
            }}>
              Start Free Analysis
            </h2>
            <p style={{
              fontSize: "13px",
              color: "var(--text-muted)",
              marginBottom: "24px",
              lineHeight: "1.5"
            }}>
              Takes 1-2 minutes. Progress is streamed live from our agent pool.
            </p>
            <InputForm />
          </div>
        </div>
      </main>
    </div>
  );
}
