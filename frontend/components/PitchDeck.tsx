"use client";

import { useState } from "react";
import { PitchDeck as PitchDeckType } from "@/lib/types";

const SLIDE_ICONS: Record<string, string> = {
  Problem: "❗",
  Solution: "✨",
  "Market Opportunity": "📊",
  "Business Model": "💼",
  Competition: "⚔️",
  "Traction & Milestones": "📈",
  "Financial Outlook": "💰",
};

const SLIDE_GRADIENTS = [
  "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
  "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
  "linear-gradient(135deg, #10b981 0%, #06b6d4 100%)",
  "linear-gradient(135deg, #f59e0b 0%, #f43f5e 100%)",
  "linear-gradient(135deg, #f43f5e 0%, #8b5cf6 100%)",
  "linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)",
  "linear-gradient(135deg, #10b981 0%, #8b5cf6 100%)",
];

export default function PitchDeck({ deck }: { deck: PitchDeckType }) {
  const [current, setCurrent] = useState(0);
  const slides = deck.slides;
  const slide = slides[current];
  const gradient = SLIDE_GRADIENTS[current % SLIDE_GRADIENTS.length];

  return (
    <div className="glass-card" style={{ padding: "32px" }}>
      <p className="section-label" style={{ marginBottom: "8px" }}>Pitch Deck</p>
      <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "24px" }}>
        Investor Presentation
      </h2>

      {/* Slide counter navigation */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "20px", flexWrap: "wrap" }}>
        {slides.map((s, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            style={{
              padding: "6px 14px",
              borderRadius: "100px",
              border: `1px solid ${i === current ? "transparent" : "var(--border)"}`,
              background: i === current ? SLIDE_GRADIENTS[i % SLIDE_GRADIENTS.length] : "transparent",
              color: i === current ? "white" : "var(--text-muted)",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {i + 1}. {s.title}
          </button>
        ))}
      </div>

      {/* Slide content */}
      <div
        className="slide-card animate-fade-in"
        key={current}
        style={{ position: "relative", overflow: "hidden" }}
      >
        {/* Accent bar */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: gradient }} />

        {/* Slide number */}
        <div style={{
          position: "absolute", top: "20px", right: "24px",
          fontSize: "12px", fontWeight: 700,
          color: "rgba(255,255,255,0.2)",
          fontFamily: "'Space Grotesk', sans-serif",
        }}>
          {current + 1}/{slides.length}
        </div>

        {/* Icon + Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px", paddingTop: "12px" }}>
          <div style={{
            width: 44, height: 44,
            borderRadius: "12px",
            background: gradient,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "20px",
            boxShadow: `0 4px 16px rgba(0,0,0,0.3)`,
          }}>
            {SLIDE_ICONS[slide.title] || "📌"}
          </div>
          <h3 style={{
            fontSize: "22px", fontWeight: 800,
            fontFamily: "'Space Grotesk', sans-serif",
            background: gradient,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            {slide.title}
          </h3>
        </div>

        {/* Content */}
        <p style={{
          fontSize: "15px",
          color: "var(--text-secondary)",
          lineHeight: 1.7,
          marginBottom: "20px",
        }}>
          {slide.content}
        </p>

        {/* Bullets */}
        {slide.bullets && slide.bullets.length > 0 && (
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
            {slide.bullets.map((b, i) => (
              <li key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span style={{
                  width: 6, height: 6,
                  borderRadius: "50%",
                  background: gradient,
                  flexShrink: 0, marginTop: "8px",
                }} />
                <span style={{ fontSize: "14px", color: "var(--text-primary)", lineHeight: 1.6 }}>
                  {b}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Navigation arrows */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginTop: "16px",
      }}>
        <button
          className="btn-ghost"
          onClick={() => setCurrent(Math.max(0, current - 1))}
          disabled={current === 0}
          style={{ opacity: current === 0 ? 0.3 : 1 }}
        >
          ← Previous
        </button>
        <div style={{ display: "flex", gap: "6px" }}>
          {slides.map((_, i) => (
            <div
              key={i}
              onClick={() => setCurrent(i)}
              style={{
                width: i === current ? 20 : 6,
                height: 6,
                borderRadius: "100px",
                background: i === current ? "var(--accent-blue)" : "rgba(255,255,255,0.15)",
                cursor: "pointer",
                transition: "all 0.3s",
              }}
            />
          ))}
        </div>
        <button
          className="btn-ghost"
          onClick={() => setCurrent(Math.min(slides.length - 1, current + 1))}
          disabled={current === slides.length - 1}
          style={{ opacity: current === slides.length - 1 ? 0.3 : 1 }}
        >
          Next →
        </button>
      </div>
    </div>
  );
}
