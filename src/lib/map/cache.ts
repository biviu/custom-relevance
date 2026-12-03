import { cacheKey } from "../score-cache";
import type { Country } from "./countries";
import { levelFor, type CountryScore } from "./questions";

/** Bump when the rubric or prompt changes, so stale maps are ignored. */
export const MAP_FORMAT_VERSION = 1;

/** [country key, score, confidence], compact so a stored map stays a few KB. */
type StoredScore = [string, number, number];

/** One scored map as the server keeps it (memory and disk). */
export interface StoredMap {
  version: number;
  /** The factor as it was first typed; lookups use its normalized form. */
  factor: string;
  savedAt: number;
  scores: StoredScore[];
}

/** Normalized factor text: maps are shared across visitors by this key. */
export function mapKey(factor: string): string {
  return cacheKey(factor).replace(/\s+/g, " ");
}

export function encodeMap(factor: string, scores: CountryScore[], now: number): StoredMap {
  return {
    version: MAP_FORMAT_VERSION,
    factor,
    savedAt: now,
    scores: scores.map((s) => [s.key, s.score, s.confidence]),
  };
}

/** Parses a stored map; null when it is corrupt, from an older format, or empty. */
export function parseStoredMap(raw: unknown): StoredMap | null {
  const e = raw as Partial<StoredMap> | null;
  if (
    !e ||
    typeof e !== "object" ||
    e.version !== MAP_FORMAT_VERSION ||
    typeof e.factor !== "string" ||
    typeof e.savedAt !== "number" ||
    !Array.isArray(e.scores)
  ) {
    return null;
  }
  return { version: e.version, factor: e.factor, savedAt: e.savedAt, scores: e.scores };
}

/** Turns a stored map back into scores, skipping unknown countries and bad entries. */
export function decodeScores(map: StoredMap, countries: Country[]): CountryScore[] | null {
  const names = new Map(countries.map((c) => [c.key, c.name]));
  const scores: CountryScore[] = [];
  for (const item of map.scores) {
    if (!Array.isArray(item) || item.length !== 3) continue;
    const [key, score, confidence] = item;
    const name = names.get(key);
    if (name === undefined || typeof score !== "number" || typeof confidence !== "number") continue;
    scores.push({ key, name, score, confidence, level: levelFor(score) });
  }
  return scores.length > 0 ? scores : null;
}
