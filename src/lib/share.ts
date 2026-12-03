import { MAPS_URL } from "./site";

/** Every share points at biviu.com, wherever the page was opened. */
export function shareUrl(factor: string): string {
  const f = factor.trim();
  return f ? `${MAPS_URL}?${new URLSearchParams({ factor: f })}` : MAPS_URL;
}

/** The share image for a factor (the same card X and LinkedIn show). */
export function imageUrl(factor: string, base = MAPS_URL): string {
  const f = factor.trim();
  return `${base}/api/map/image${f ? `?${new URLSearchParams({ factor: f })}` : ""}`;
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** The post text: the factor and the top three, short enough for X with the link. */
export function shareText(factor: string, top: string[]): string {
  const lead = `Every country scored on "${clip(factor.trim(), 100)}".`;
  return top.length > 0 ? `${lead} Top ${Math.min(top.length, 3)}: ${top.slice(0, 3).join(", ")}.` : lead;
}

export function xIntentUrl(text: string, url: string): string {
  return `https://x.com/intent/post?${new URLSearchParams({ text, url })}`;
}

/** LinkedIn only takes the link; the post shows the page's share card. */
export function linkedInUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?${new URLSearchParams({ url })}`;
}

/** A file name for the downloaded image, e.g. "biviu-map-coffee-culture.png". */
export function imageFileName(factor: string): string {
  const slug = factor
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return `biviu-map${slug ? `-${slug}` : ""}.png`;
}
