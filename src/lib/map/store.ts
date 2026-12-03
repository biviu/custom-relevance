import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { decodeScores, encodeMap, mapKey, parseStoredMap, type StoredMap } from "./cache";
import { COUNTRIES } from "./countries";
import type { CountryScore } from "./questions";

/**
 * Scored maps, shared by every visitor: a shared link (biviu.com/maps?factor=…)
 * opens instantly, its share image shows the map, and a factor someone already
 * scored costs nothing. Memory in front; with MAPS_DATA_DIR set (a Railway
 * volume) each map is also one small JSON file, so maps survive redeploys.
 * Disk errors are logged and ignored: the store then works from memory alone.
 */
export interface MapStore {
  get(factor: string): Promise<StoredMap | null>;
  save(factor: string, scores: CountryScore[]): Promise<StoredMap>;
}

export const MEMORY_LIMIT = 500;

export function createMapStore({
  dir,
  memoryLimit = MEMORY_LIMIT,
  now = Date.now,
}: {
  dir?: string;
  memoryLimit?: number;
  now?: () => number;
} = {}): MapStore {
  // Insertion order doubles as recency: a hit is re-inserted at the end.
  const memory = new Map<string, StoredMap>();

  function remember(key: string, map: StoredMap) {
    memory.delete(key);
    memory.set(key, map);
    while (memory.size > memoryLimit) {
      const oldest = memory.keys().next().value;
      if (oldest === undefined) break;
      memory.delete(oldest);
    }
  }

  const fileFor = (key: string) =>
    join(dir ?? "", `${createHash("sha1").update(key).digest("hex")}.json`);

  return {
    async get(factor) {
      const key = mapKey(factor);
      if (!key) return null;
      const hit = memory.get(key);
      if (hit) {
        remember(key, hit);
        return hit;
      }
      if (!dir) return null;
      try {
        const map = parseStoredMap(JSON.parse(await readFile(fileFor(key), "utf8")));
        if (map && mapKey(map.factor) === key) {
          remember(key, map);
          return map;
        }
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
          console.error("[map-store] read failed", err);
        }
      }
      return null;
    },

    async save(factor, scores) {
      const key = mapKey(factor);
      const map = encodeMap(factor.trim(), scores, now());
      remember(key, map);
      if (dir) {
        try {
          await mkdir(dir, { recursive: true });
          const file = fileFor(key);
          // Write then rename, so a reader never sees half a file.
          const tmp = `${file}.${process.pid}.tmp`;
          await writeFile(tmp, JSON.stringify(map));
          await rename(tmp, file);
        } catch (err) {
          console.error("[map-store] write failed", err);
        }
      }
      return map;
    },
  };
}

/** Scores for a stored map, ready for the page, the API and the share image. */
export function storedScores(map: StoredMap | null): CountryScore[] | null {
  return map ? decodeScores(map, COUNTRIES) : null;
}

const globalForStore = globalThis as unknown as { __mapStore?: MapStore };

/** The process-wide store (one instance across hot reloads in dev). */
export const mapStore: MapStore = (globalForStore.__mapStore ??= createMapStore({
  dir: process.env.MAPS_DATA_DIR || undefined,
}));
