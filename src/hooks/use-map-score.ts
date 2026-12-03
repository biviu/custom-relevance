"use client";

import { useCallback, useEffect, useState } from "react";
import posthog from "posthog-js";
import type { CountryScore } from "@/lib/map/questions";
import { apiPath } from "@/lib/site";
import type { MapScoreErrorBody, MapScoreResponseBody, ScoreErrorCode } from "@/lib/types";

export type MapStatus = "idle" | "loading" | "ready" | "error";

interface MapScoreState {
  /** The factor these scores (or this error) belong to. */
  factor: string;
  status: MapStatus;
  scores: CountryScore[] | null;
  error?: string;
  code?: ScoreErrorCode;
}

/**
 * Scores every country on `factor`. The page passes `initialScores` when the
 * map is already stored on the server (a shared link, a popular factor);
 * otherwise one request scores it, and the server stores it for everyone.
 * Changing the factor (or unmounting) stops waiting for a request in flight.
 */
export function useMapScore(factor: string, initialScores: CountryScore[] | null) {
  const [state, setState] = useState<MapScoreState>(() =>
    initialScores ? { factor, status: "ready", scores: initialScores } : { factor: "", status: "idle", scores: null },
  );
  const [attempt, setAttempt] = useState(0);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!factor) {
      setState({ factor: "", status: "idle", scores: null });
      return;
    }
    if (initialScores) {
      setState({ factor, status: "ready", scores: initialScores });
      return;
    }

    // Keep the previous map on screen (dimmed) while the new one loads.
    setState((prev) => ({ factor, status: "loading", scores: prev.scores }));
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(apiPath("/api/map/score"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ factor }),
          signal: controller.signal,
        });
        const json: unknown = await res.json().catch(() => null);
        if (!res.ok) {
          const err = json as Partial<MapScoreErrorBody> | null;
          setState({
            factor,
            status: "error",
            scores: null,
            error: err?.error ?? `Scoring failed (HTTP ${res.status}).`,
            code: err?.code ?? "unknown",
          });
          return;
        }
        const { scores, cached } = json as MapScoreResponseBody;
        if (!Array.isArray(scores) || scores.length === 0) {
          setState({ factor, status: "error", scores: null, error: "No scores came back. Try again.", code: "unknown" });
          return;
        }
        posthog.capture("map_scored", { cached: Boolean(cached) });
        setState({ factor, status: "ready", scores });
      } catch {
        if (controller.signal.aborted) return;
        setState({ factor, status: "error", scores: null, error: "Could not reach the server.", code: "connection" });
      }
    })();

    return () => controller.abort();
  }, [factor, initialScores, attempt]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, retry };
}
