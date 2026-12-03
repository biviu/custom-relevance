import { geoEqualEarth, geoPath } from "d3-geo";
import { COUNTRY_FEATURES } from "./countries";

/** The map's drawing size; the page and the share image both scale this. */
export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 470;

export interface CountryPath {
  key: string;
  name: string;
  d: string;
}

let paths: CountryPath[] | null = null;

/** Every country's outline in an Equal Earth projection, computed once. */
export function countryPaths(): CountryPath[] {
  if (!paths) {
    const projection = geoEqualEarth().fitSize([MAP_WIDTH, MAP_HEIGHT], {
      type: "FeatureCollection",
      features: COUNTRY_FEATURES,
    });
    // One decimal is under a pixel even at full zoom, and keeps the paths small.
    const path = geoPath(projection).digits(1);
    paths = COUNTRY_FEATURES.map((f) => ({ key: f.key, name: f.properties.name, d: path(f) ?? "" }));
  }
  return paths;
}

/** The map as a standalone SVG document, for the share image. */
export function mapSvg(fillFor: (key: string) => string): string {
  const body = countryPaths()
    .map(({ key, d }) => `<path d="${d}" fill="${fillFor(key)}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" width="${MAP_WIDTH}" height="${MAP_HEIGHT}"><g stroke="#ffffff" stroke-width="0.6" stroke-linejoin="round">${body}</g></svg>`;
}
