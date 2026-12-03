import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { clampText, MAX_FACTOR_TEXT_LENGTH } from "@/lib/limits";
import { LEGEND_STOPS, NO_DATA_COLOR, relativeColorScale } from "@/lib/map/color";
import { MAP_HEIGHT, MAP_WIDTH, mapSvg } from "@/lib/map/geometry";
import { mapStore, storedScores } from "@/lib/map/store";

/**
 * The share card for a map: what X and LinkedIn show for a shared link, and
 * what Copy image and Download hand out. Same look as biviu.com's cards
 * (../biviu/website/app/_site/og-card.tsx): Geist with its kerning stripped,
 * the Biviu mark, the off-white page and the green bottom rule.
 * It only reads stored maps; a crawler never starts a scoring call.
 */
export const dynamic = "force-dynamic";

const SIZE = { width: 1200, height: 630 };
const GREEN = "#1f6b3a";
const INK = "#0a0a0a";
const MUTED = "#6a6a6a";
const MAP_BOX = { width: 760, height: Math.round((760 * MAP_HEIGHT) / MAP_WIDTH) };

const file = (name: string) => readFile(join(process.cwd(), "public", name));
const mark = file("biviu.svg").then((b) => `data:image/svg+xml;base64,${b.toString("base64")}`);
const fonts = Promise.all([file("fonts/geist-400.ttf"), file("fonts/geist-600.ttf")]).then(([regular, semibold]) => [
  { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
  { name: "Geist", data: semibold, weight: 600 as const, style: "normal" as const },
]);

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const svgUri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

export async function GET(request: NextRequest) {
  const factor = clampText(request.nextUrl.searchParams.get("factor") ?? "", MAX_FACTOR_TEXT_LENGTH);
  const stored = factor ? await mapStore.get(factor) : null;
  const scores = storedScores(stored);

  const colorFor = relativeColorScale((scores ?? []).map((s) => s.score));
  const byKey = new Map((scores ?? []).map((s) => [s.key, s.score]));
  const map = svgUri(
    mapSvg((key) => {
      const score = byKey.get(key);
      return score === undefined ? NO_DATA_COLOR : colorFor(score);
    }),
  );
  const ranked = [...(scores ?? [])].sort((a, b) => b.score - a.score);
  const top = ranked.slice(0, 3);
  const bottom = ranked.slice(-3).reverse();
  const title = scores && stored ? clip(stored.factor, 70) : "anything";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#f8f8f8",
          padding: "44px 64px 36px",
          borderBottom: `16px solid ${GREEN}`,
          fontFamily: "Geist",
          color: INK,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={await mark} width={54} height={36} alt="" />
            <span style={{ fontSize: 32, fontWeight: 600, color: GREEN, letterSpacing: -1 }}>Biviu</span>
          </div>
          <span style={{ fontSize: 24, color: MUTED }}>biviu.com/maps</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 26 }}>
          <span style={{ fontSize: 26, color: MUTED }}>Every country, scored on</span>
          <span
            style={{
              fontSize: title.length > 34 ? 40 : 52,
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              marginTop: 6,
              maxWidth: 1072,
            }}
          >
            {title}
          </span>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "space-between", gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 288, gap: 22, paddingBottom: 6 }}>
            {scores ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <Ranked label="Highest" items={top.map((s) => ({ name: s.name, color: colorFor(s.score) }))} />
                <Ranked label="Lowest" items={bottom.map((s) => ({ name: s.name, color: colorFor(s.score) }))} />
              </div>
            ) : (
              <span style={{ fontSize: 26, lineHeight: 1.35, color: MUTED }}>
                Type a factor and every country gets a score, from red to green.
              </span>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div
                style={{
                  display: "flex",
                  height: 12,
                  borderRadius: 6,
                  background: `linear-gradient(to right, ${LEGEND_STOPS.join(", ")})`,
                }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: MUTED }}>
                <span>Lowest</span>
                <span>Highest</span>
              </div>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={map} width={MAP_BOX.width} height={MAP_BOX.height} alt="" />
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: await fonts,
      headers: {
        // A stored map never changes; the generic card may become a map soon.
        "Cache-Control": scores
          ? "public, max-age=86400, s-maxage=604800"
          : "public, max-age=60, s-maxage=60",
      },
    },
  );
}

function Ranked({ label, items }: { label: string; items: { name: string; color: string }[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 18, color: MUTED }}>{label}</span>
      {items.map((item) => (
        <div key={item.name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", width: 16, height: 16, borderRadius: 3, background: item.color }} />
          <span style={{ fontSize: 24, lineHeight: 1.15 }}>{clip(item.name, 22)}</span>
        </div>
      ))}
    </div>
  );
}
