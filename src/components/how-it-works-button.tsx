"use client";

import { CircleHelp } from "lucide-react";
import { useOnboarding } from "@/components/onboarding-provider";
import { BUTTON } from "@/components/ui";
import { cn } from "@/lib/utils";

/** Opens the How it works dialog: an icon on phones, a quiet text button from 640px. */
export function HowItWorksButton() {
  const { isOpen, openOnboarding } = useOnboarding();
  const dialogProps = {
    type: "button",
    onClick: openOnboarding,
    "aria-haspopup": "dialog",
    "aria-controls": "onboarding-dialog",
    "aria-expanded": isOpen,
  } as const;

  return (
    <>
      <button
        {...dialogProps}
        aria-label="How it works"
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-[4px] border border-line text-ink sm:hidden"
      >
        <CircleHelp className="size-5" strokeWidth={1.5} aria-hidden />
      </button>
      <button {...dialogProps} className={cn(BUTTON.quiet, "hidden h-9 sm:inline-flex")}>
        How it works
      </button>
    </>
  );
}
