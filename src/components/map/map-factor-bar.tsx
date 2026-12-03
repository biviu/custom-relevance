"use client";

import { useState } from "react";
import { BUTTON, INPUT, SMALL_BUTTON } from "@/components/ui";
import { MAX_FACTOR_TEXT_LENGTH } from "@/lib/limits";
import { cacheKey } from "@/lib/score-cache";
import { cn } from "@/lib/utils";

export const SUGGESTED_FACTORS = [
  "Quality of street food",
  "Safety walking at night",
  "Cost of living",
  "Internet speed",
  "Coffee culture",
] as const;

export function MapFactorBar({
  factor,
  loading,
  onSubmit,
}: {
  factor: string;
  loading: boolean;
  onSubmit: (factor: string) => void;
}) {
  const [draft, setDraft] = useState(factor);
  const trimmed = draft.trim();

  return (
    <section aria-label="Map factor" className="mt-6 flex flex-col gap-3">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (trimmed) onSubmit(trimmed);
        }}
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={MAX_FACTOR_TEXT_LENGTH}
          placeholder="Score countries by…"
          aria-label="Factor to score every country by"
          enterKeyHint="go"
          className={cn(INPUT, "flex-1 sm:max-w-[560px]")}
        />
        <button type="submit" disabled={!trimmed || loading} className={cn(BUTTON.primary, "shrink-0")}>
          {loading ? "Scoring…" : "Score"}
        </button>
      </form>

      <div className="-mx-6 flex items-center gap-2 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:px-0">
        <span className="shrink-0 text-[0.875rem] text-muted">Try</span>
        {SUGGESTED_FACTORS.map((suggestion) => {
          const active = cacheKey(suggestion) === cacheKey(factor);
          return (
            <button
              key={suggestion}
              type="button"
              disabled={loading && active}
              aria-pressed={active}
              onClick={() => {
                setDraft(suggestion);
                onSubmit(suggestion);
              }}
              className={cn(SMALL_BUTTON, "h-8 text-[0.8125rem]", active && "border-accent text-accent hover:border-accent")}
            >
              {suggestion}
            </button>
          );
        })}
      </div>
    </section>
  );
}
