"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "World map", short: "Map" },
  { href: "/ranking", label: "Ranking", short: "Ranking" },
] as const;

// biviu.com's nav link: an underline grows in on hover and focus, and stays under the current page.
const linkClass =
  "relative inline-flex h-9 items-center rounded px-2.5 text-[15px] font-medium no-underline outline-offset-4 before:absolute before:inset-x-2.5 before:-bottom-0.5 before:h-0.5 before:origin-right before:scale-x-0 before:rounded before:bg-current before:transition-transform before:duration-150 hover:before:scale-x-100 focus-visible:before:scale-x-100 aria-[current=page]:before:scale-x-100 sm:px-3 sm:before:inset-x-3";

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Tools" className="flex min-w-0 items-center">
      {TABS.map((tab) => {
        const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined} className={linkClass}>
            <span className="sm:hidden">{tab.short}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
