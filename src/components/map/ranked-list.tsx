"use client";

import { Medal, isMedalRank } from "@/components/medal";
import { sheet } from "@/components/ui";
import { toPercent, toPercentScore, type CountryScore } from "@/lib/map/questions";
import { cn } from "@/lib/utils";

export interface RankedCountry extends CountryScore {
  rank: number;
}

export function RankedList({
  title,
  items,
  colorFor,
  selectedKey,
  onHighlight,
  onSelect,
}: {
  title: string;
  items: RankedCountry[];
  colorFor: (score: number) => string;
  selectedKey: string | null;
  onHighlight: (key: string | null) => void;
  onSelect: (key: string) => void;
}) {
  return (
    <section className={cn(sheet, "overflow-hidden")}>
      <h2 className="flex h-10 items-center border-b border-line px-4 text-[0.875rem] text-muted">{title}</h2>
      <ol onMouseLeave={() => onHighlight(null)}>
        {items.map((c) => (
          <li key={c.key} className="border-b border-line last:border-b-0">
            <button
              type="button"
              onMouseEnter={() => onHighlight(c.key)}
              onFocus={() => onHighlight(c.key)}
              onBlur={() => onHighlight(null)}
              onClick={() => onSelect(c.key)}
              aria-pressed={selectedKey === c.key}
              className={cn(
                "grid h-12 w-full cursor-pointer grid-cols-[36px_12px_1fr_auto_auto] items-center gap-2.5 pr-4 pl-2 text-left transition-colors hover:bg-ink/[0.03] focus-visible:bg-ink/[0.03] focus-visible:outline-none",
                selectedKey === c.key && "bg-ink/[0.03]",
              )}
            >
              <span className="flex justify-center">
                {isMedalRank(c.rank) ? (
                  <Medal rank={c.rank} />
                ) : (
                  <span className="font-mono text-[0.8125rem] text-muted tabular-nums">{c.rank}</span>
                )}
              </span>
              <span className="size-3 rounded-[3px]" style={{ backgroundColor: colorFor(c.score) }} />
              <span className="truncate text-[0.9375rem] text-ink">{c.name}</span>
              <span className="font-mono text-[0.9375rem] text-ink tabular-nums">{toPercentScore(c.score)}</span>
              <span className="min-w-[64px] text-right font-mono text-xs whitespace-nowrap text-muted tabular-nums">
                {toPercent(c.confidence)} conf.
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
