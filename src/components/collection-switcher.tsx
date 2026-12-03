"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { Collection } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CollectionSwitcher({
  collections,
  collectionId,
  onCollectionChange,
}: {
  collections: Collection[];
  collectionId: string;
  onCollectionChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const current = collections.find((c) => c.id === collectionId) ?? collections[0];

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (!anchorRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={anchorRef} className="relative w-full sm:w-auto">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] border border-line bg-white px-3.5 text-[0.9375rem] font-medium text-ink transition-colors hover:border-ink/40 hover:bg-ink/[0.03] sm:w-auto sm:justify-start"
      >
        <span>{current.label}</span>
        <ChevronDown className="size-3 stroke-[2]" />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute top-[calc(100%+6px)] right-0 left-0 z-[100] flex flex-col gap-px rounded-[4px] border border-line bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_18px_40px_-18px_rgba(0,0,0,0.32)] sm:right-auto sm:w-[190px]"
        >
          {collections.map((c) => {
            const selected = c.id === current.id;
            return (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onCollectionChange(c.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex min-h-10 cursor-pointer items-center justify-between rounded-[4px] px-2.5 text-left text-[0.875rem] font-medium transition-colors sm:min-h-9",
                  selected
                    ? "bg-accent/8 text-accent"
                    : "text-ink hover:bg-ink/[0.03] hover:text-ink",
                )}
              >
                <span>{c.label}</span>
                {selected && <Check className="size-3.5 stroke-[2]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
