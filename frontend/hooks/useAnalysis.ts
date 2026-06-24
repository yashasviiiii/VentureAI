"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { AnalysisReport, ProgressEvent } from "@/lib/types";
import { getStreamUrl } from "@/lib/api";

export interface AnalysisState {
  status: "idle" | "streaming" | "complete" | "error";
  progress: { agent: string; message: string }[];
  report: AnalysisReport | null;
  error: string | null;
}

export function useAnalysis(analysisId: string | null) {
  const [state, setState] = useState<AnalysisState>({
    status: "idle",
    progress: [],
    report: null,
    error: null,
  });
  const esRef = useRef<EventSource | null>(null);

  const connect = useCallback((id: string) => {
    if (esRef.current) {
      esRef.current.close();
    }

    setState({ status: "streaming", progress: [], report: null, error: null });

    const es = new EventSource(getStreamUrl(id));
    esRef.current = es;

    es.onmessage = (e) => {
      try {
        const event: ProgressEvent = JSON.parse(e.data);

        if (event.type === "progress") {
          setState((prev) => ({
            ...prev,
            progress: [
              ...prev.progress,
              { agent: event.agent || "", message: event.message || "" },
            ],
          }));
        } else if (event.type === "complete") {
          setState((prev) => ({
            ...prev,
            status: "complete",
            report: event.data || null,
          }));
          es.close();
        } else if (event.type === "error") {
          setState((prev) => ({
            ...prev,
            status: "error",
            error: event.message || "Analysis failed",
          }));
          es.close();
        }
      } catch (err) {
        console.error("Failed to parse SSE event:", err);
      }
    };

    es.onerror = () => {
      setState((prev) => ({
        ...prev,
        status: "error",
        error: "Connection to analysis stream lost. Please refresh.",
      }));
      es.close();
    };
  }, []);

  useEffect(() => {
    if (analysisId) {
      connect(analysisId);
    }
    return () => {
      esRef.current?.close();
    };
  }, [analysisId, connect]);

  return state;
}
