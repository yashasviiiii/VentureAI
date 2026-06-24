"use client";

import { FounderFeedback as FounderFeedbackType } from "@/lib/types";

export default function FounderFeedback({ feedback }: { feedback: FounderFeedbackType }) {
  return (
    <div className="glass-card" style={{ padding: "32px" }}>
      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <p className="section-label" style={{ marginBottom: "8px" }}>Advisor Feedback</p>
        <h2 style={{ fontSize: "22px", fontWeight: 700, color: "var(--text-primary)" }}>
          Actionable Founder Advice
        </h2>
      </div>

      {/* Grid: Risk & Opportunity */}
      <div className="grid-2" style={{ gap: "20px", marginBottom: "28px" }}>
        {/* Risk Card */}
        <div style={{
          background: "rgba(244, 63, 94, 0.02)",
          border: "1px solid rgba(244, 63, 94, 0.12)",
          borderRadius: "var(--radius)",
          padding: "24px"
        }}>
          <span style={{ fontSize: "24px", display: "block", marginBottom: "12px" }}>⚠️</span>
          <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#fb7185", marginBottom: "8px" }}>
            Critical Risk to Solve
          </h3>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            {feedback.biggest_risk}
          </p>
        </div>

        {/* Opportunity Card */}
        <div style={{
          background: "rgba(16, 185, 129, 0.02)",
          border: "1px solid rgba(16, 185, 129, 0.12)",
          borderRadius: "var(--radius)",
          padding: "24px"
        }}>
          <span style={{ fontSize: "24px", display: "block", marginBottom: "12px" }}>🔥</span>
          <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#34d399", marginBottom: "8px" }}>
            Primary Growth Opportunity
          </h3>
          <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
            {feedback.biggest_opportunity}
          </p>
        </div>
      </div>

      {/* Suggested MVP Section */}
      <div style={{
        background: "rgba(139, 92, 246, 0.04)",
        border: "1px solid rgba(139, 92, 246, 0.15)",
        borderRadius: "var(--radius)",
        padding: "24px",
        marginBottom: "28px"
      }}>
        <h3 style={{
          fontSize: "14px",
          fontWeight: 700,
          color: "var(--accent-purple)",
          marginBottom: "12px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          textTransform: "uppercase",
          letterSpacing: "0.05em"
        }}>
          🛠️ Scoped 4-Week MVP Plan
        </h3>
        <p style={{
          fontSize: "14px",
          color: "var(--text-primary)",
          lineHeight: "1.7",
          whiteSpace: "pre-line"
        }}>
          {feedback.suggested_mvp}
        </p>
      </div>

      {/* GTM & First 100 Customers Side by Side */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "24px"
      }} className="grid-2">
        {/* Go-To-Market Strategy */}
        <div style={{
          background: "rgba(255, 255, 255, 0.01)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: "24px"
        }}>
          <h4 style={{
            fontSize: "14px",
            fontWeight: 700,
            color: "var(--text-primary)",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            🎯 Go-To-Market (GTM)
          </h4>
          <p style={{
            fontSize: "13px",
            color: "var(--text-secondary)",
            lineHeight: "1.7",
            whiteSpace: "pre-line"
          }}>
            {feedback.go_to_market}
          </p>
        </div>

        {/* First 100 Customers Playbook */}
        <div style={{
          background: "rgba(255, 255, 255, 0.01)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: "24px"
        }}>
          <h4 style={{
            fontSize: "14px",
            fontWeight: 700,
            color: "var(--text-primary)",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            👥 First 100 Customers Playbook
          </h4>
          <p style={{
            fontSize: "13px",
            color: "var(--text-secondary)",
            lineHeight: "1.7",
            whiteSpace: "pre-line"
          }}>
            {feedback.first_100_customers}
          </p>
        </div>
      </div>
    </div>
  );
}
