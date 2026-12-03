import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/*
 * biviu.com's building blocks (../biviu/website/app/_site/ui.tsx), trimmed to
 * what this app uses. Colors are the tokens in globals.css.
 */

/** The page width: 1280 max, 80px each side from 1024px, 48 from 640, 24 on a phone. */
export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mx-auto w-[calc(100%-48px)] max-w-[1280px] sm:w-[calc(100%-96px)] lg:w-[calc(100%-160px)]", className)}
      {...props}
    />
  );
}

const BUTTON_BASE =
  "group relative inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border px-5 text-[0.9375rem] font-medium no-underline transition-[background-color,border-color,color,translate,scale] duration-[160ms] disabled:cursor-not-allowed";

export const BUTTON = {
  primary: cn(
    BUTTON_BASE,
    "border-transparent bg-accent text-white hover:-translate-y-px hover:bg-accent-hover active:translate-y-px active:scale-[0.985] disabled:translate-y-0 disabled:bg-accent/40",
  ),
  outline: cn(BUTTON_BASE, "border-line bg-white text-ink hover:border-ink/40 hover:bg-ink/[0.03] disabled:text-muted"),
  /** Text only; an underline grows in on hover. */
  quiet: cn(
    BUTTON_BASE,
    "border-0 bg-transparent px-2 before:absolute before:inset-x-2 before:-bottom-0.5 before:h-0.5 before:origin-right before:scale-x-0 before:rounded before:bg-current before:transition-transform before:duration-150 hover:before:scale-x-100",
  ),
};

/** A smaller outline button for tool controls (share, suggestions). */
export const SMALL_BUTTON =
  "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[4px] border border-line bg-white px-3 text-[0.875rem] font-medium text-ink no-underline transition-colors hover:border-ink/40 hover:bg-ink/[0.03] disabled:cursor-default disabled:opacity-60";

/** An underlined text link that turns green on hover. */
export const textLink =
  "font-medium underline decoration-ink/30 underline-offset-[6px] transition-[text-decoration-color] hover:decoration-accent";

/** A white product sheet: the map, lists and tables sit on these. */
export const sheet = "rounded-md border border-line bg-white";

/** The text input every tool uses. */
export const INPUT =
  "h-11 min-w-0 rounded-[4px] border border-line bg-white px-3.5 text-base text-ink transition-colors placeholder:text-muted/80 hover:border-ink/40 focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-ring)] focus:outline-none";
