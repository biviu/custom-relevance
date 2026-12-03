import { HowItWorksButton } from "@/components/how-it-works-button";
import { SiteNav } from "@/components/site-nav";
import { TrackedLink } from "@/components/tracked-link";
import { BUTTON, Container } from "@/components/ui";
import { APP_URL, BASE_PATH, MAIN_ACTION, SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The top bar, after biviu.com's: the Biviu logo (back to biviu.com), the two
 * tools, How it works and the main action.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-page text-ink">
      <Container className="flex h-14 items-center gap-3 sm:h-[72px] sm:gap-6">
        <a
          href={SITE_URL}
          aria-label="Biviu home"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 no-underline"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${BASE_PATH}/biviu.svg`} alt="" width={36} height={24} className="h-6 w-9 shrink-0" />
          <span className="block -translate-y-[1.8px] font-wordmark text-[30px] leading-[30px] font-bold tracking-[-0.44px] text-accent">
            Biviu
          </span>
        </a>

        <SiteNav />

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
          <HowItWorksButton />
          <TrackedLink
            href={APP_URL}
            event="cta_clicked"
            properties={{ place: "header" }}
            className={cn(BUTTON.primary, "hidden h-11 px-5 sm:inline-flex")}
          >
            {MAIN_ACTION}
          </TrackedLink>
        </div>
      </Container>
    </header>
  );
}
