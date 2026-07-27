import { AnalyzeRequest, AnalysisReport } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function startAnalysis(request: AnalyzeRequest): Promise<{ id: string }> {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function getAnalysis(id: string): Promise<{ status: string; result?: AnalysisReport }> {
  const res = await fetch(`${API_BASE}/api/analyze/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function getStreamUrl(id: string): string {
  return `${API_BASE}/api/analyze/${id}/stream`;
}

export interface AnalysisSummary {
  id: string;
  mode: "url" | "idea";
  startup_name: string | null;
  status: "running" | "complete" | "error";
  created_at: string;
  overall_score: number | null;
  industry: string | null;
}

export async function getAnalyses(limit = 20, offset = 0): Promise<{ items: AnalysisSummary[]; total: number }> {
  const res = await fetch(`${API_BASE}/api/analyses?limit=${limit}&offset=${offset}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

