import { cache } from "react";
import type { Metadata } from "next";
import { MapPlayground } from "@/components/map/map-playground";
import { clampText, MAX_FACTOR_TEXT_LENGTH } from "@/lib/limits";
import { COUNTRIES } from "@/lib/map/countries";
import { mapStore, storedScores } from "@/lib/map/store";
import { imageUrl, shareUrl } from "@/lib/share";
import { MAPS_URL } from "@/lib/site";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readFactor(params: Awaited<SearchParams>): string {
  const raw = params.factor;
  return clampText((Array.isArray(raw) ? raw[0] : raw) ?? "", MAX_FACTOR_TEXT_LENGTH);
}

/** One store lookup per request, shared by the metadata and the page. */
const loadMap = cache(async (factor: string) => {
  const stored = factor ? await mapStore.get(factor) : null;
  const scores = storedScores(stored);
  return stored && scores ? { factor: stored.factor, scores } : null;
});

const TITLE = "World map of any factor";
const DESCRIPTION = `Type any factor and Biviu scores all ${COUNTRIES.length} countries on it, from red to green. Free, no sign-up.`;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const factor = readFactor(await searchParams);
  const map = await loadMap(factor);
  // There is one map page: every ?factor= link is the same page to search engines.
  const base: Metadata = { alternates: { canonical: MAPS_URL } };

  if (!map) {
    const image = { url: imageUrl(""), width: 1200, height: 630, alt: "A world map scored on any factor" };
    return {
      ...base,
      title: TITLE,
      description: DESCRIPTION,
      openGraph: { title: `Biviu | ${TITLE}`, description: DESCRIPTION, url: MAPS_URL, images: [image] },
      twitter: { card: "summary_large_image", title: `Biviu | ${TITLE}`, description: DESCRIPTION, images: [image] },
    };
  }

  const ranked = [...map.scores].sort((a, b) => b.score - a.score);
  const title = `Every country scored on ${map.factor}`;
  const description = `Highest: ${ranked
    .slice(0, 3)
    .map((s) => s.name)
    .join(", ")}. Lowest: ${ranked
    .slice(-3)
    .reverse()
    .map((s) => s.name)
    .join(", ")}. Type any factor and Biviu scores every country on it.`;
  const image = { url: imageUrl(map.factor), width: 1200, height: 630, alt: `World map: ${title}` };
  return {
    ...base,
    title,
    description,
    openGraph: { title, description, url: shareUrl(map.factor), images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function MapPage({ searchParams }: { searchParams: SearchParams }) {
  const factor = readFactor(await searchParams);
  const map = await loadMap(factor);
  return <MapPlayground factor={factor} initialScores={map?.scores ?? null} />;
}
