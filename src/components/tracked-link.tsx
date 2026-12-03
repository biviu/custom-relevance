"use client";

import posthog from "posthog-js";

type Props = React.ComponentProps<"a"> & {
  event: string;
  properties?: Record<string, string>;
};

/** A link that sends one PostHog event on click (no-op when PostHog is off). */
export function TrackedLink({ event, properties, onClick, ...props }: Props) {
  return (
    <a
      {...props}
      onClick={(e) => {
        posthog.capture(event, properties);
        onClick?.(e);
      }}
    />
  );
}
