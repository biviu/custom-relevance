"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MapFactorBar } from "@/components/map/map-factor-bar";
import { MapLegend } from "@/components/map/map-legend";
import { RankedList, type RankedCountry } from "@/components/map/ranked-list";
import { ShareBar } from "@/components/map/share-bar";
import { WorldMap } from "@/components/map/world-map";
import { TrackedLink } from "@/components/tracked-link";
import { Container, sheet, textLink } from "@/components/ui";
import { useMapScore } from "@/hooks/use-map-score";
import { relativeColorScale } from "@/lib/map/color";
import { COUNTRIES } from "@/lib/map/countries";
import type { CountryScore } from "@/lib/map/questions";
import { APP_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export function MapPlayground({
  factor,
  initialScores,
}: {
  /** From `?factor=`, which is what makes a map shareable. */
  factor: string;
  /** The stored map for this factor, when the server has one. */
  initialScores: CountryScore[] | null;
}) {
  const router = useRouter();
  const { status, scores, error, code, retry } = useMapScore(factor, initialScores);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const loading = status === "loading";

  const { byKey, top, bottom, colorFor } = useMemo(() => {
    const list = scores ?? [];
    const ranked: RankedCountry[] = [...list]
      .sort((a, b) => b.score - a.score)
      .map((s, i) => ({ ...s, rank: i + 1 }));
    return {
      byKey: new Map(list.map((s) => [s.key, s])),
      top: ranked.slice(0, 10),
      bottom: ranked.slice(-10).reverse(),
      colorFor: relativeColorScale(list.map((s) => s.score)),
    };
  }, [scores]);

  function submit(next: string) {
    if (next.toLowerCase() === factor.toLowerCase()) {
      if (status === "error") retry();
      return;
    }
    router.push(`/?${new URLSearchParams({ factor: next })}`, { scroll: false });
  }

  const hasScores = top.length > 0;
  const ready = status === "ready" && hasScores;

  return (
    <main id="main-content">
      <Container className="flex flex-col pt-8 pb-[max(4rem,env(safe-area-inset-bottom))] sm:pt-12">
        <h1 className="max-w-[900px] text-[2rem] leading-[1.08] font-normal tracking-[-0.035em] text-balance sm:text-[2.75rem]">
          {factor ? <>Every country, scored on &ldquo;{factor}&rdquo;</> : "Every country, scored on anything"}
        </h1>
        <p className="mt-3 max-w-[640px] text-base text-muted">
          Type a factor and Biviu scores all {COUNTRIES.length} countries, from red (lowest) to green (highest).
          Free, no sign-up.
        </p>

        {/* Keyed by factor so back/forward navigation refills the input. */}
        <MapFactorBar key={factor} factor={factor} loading={loading} onSubmit={submit} />

        <section
          aria-label="World map"
          className={cn(sheet, "mt-6 overflow-hidden shadow-[0_20px_50px_-28px_rgba(18,52,30,0.4)]")}
        >
          {hasScores && (
            <header className="flex flex-col gap-3 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5">
              <MapLegend lowest={bottom[0].name} highest={top[0].name} />
              {ready && <ShareBar factor={factor} top={top.slice(0, 3).map((c) => c.name)} />}
            </header>
          )}

          {status === "error" && (
            <div
              role="alert"
              className={cn(
                "flex items-center justify-between gap-3 border-b px-4 py-2.5 text-[0.875rem] sm:px-5",
                code === "quota_exceeded"
                  ? "border-line bg-page text-muted"
                  : "border-[#fee2e2] bg-[#fef2f2] text-[#b91c1c]",
              )}
            >
              <span>{error}</span>
              {code !== "quota_exceeded" && (
                <button
                  type="button"
                  onClick={retry}
                  className="shrink-0 cursor-pointer rounded-[4px] border border-[#fca5a5] bg-white px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[#fee2e2]"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <WorldMap
            scores={byKey}
            colorFor={colorFor}
            loading={loading}
            countryCount={COUNTRIES.length}
            highlightKey={highlightKey}
            selectedKey={selectedKey}
            onSelect={setSelectedKey}
          />
        </section>

        {hasScores && (
          <div className={cn("mt-4 grid gap-4 transition-opacity md:grid-cols-2", loading && "opacity-50")}>
            <RankedList
              title="Highest 10"
              items={top}
              colorFor={colorFor}
              selectedKey={selectedKey}
              onHighlight={setHighlightKey}
              onSelect={setSelectedKey}
            />
            <RankedList
              title="Lowest 10"
              items={bottom}
              colorFor={colorFor}
              selectedKey={selectedKey}
              onHighlight={setHighlightKey}
              onSelect={setSelectedKey}
            />
          </div>
        )}

        <p className="mt-6 text-[0.8125rem] leading-[1.4] text-muted">
          Colors are relative: red is the lowest-scoring country, green the highest. Scores are AI estimates, not
          official statistics.
        </p>
        <p className="mt-2 text-[0.9375rem]">
          Need a list scored on your own criteria? Biviu builds it, and every cell links to its source.{" "}
          <TrackedLink href={APP_URL} event="cta_clicked" properties={{ place: "map" }} className={textLink}>
            Try Biviu for free
          </TrackedLink>
        </p>
      </Container>
    </main>
  );
}
