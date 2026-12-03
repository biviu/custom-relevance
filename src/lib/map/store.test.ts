import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COUNTRIES } from "./countries";
import { levelFor, type CountryScore } from "./questions";
import { createMapStore, storedScores } from "./store";

const scores: CountryScore[] = COUNTRIES.slice(0, 3).map((c, i) => ({
  key: c.key,
  name: c.name,
  score: i,
  confidence: 0.9,
  level: levelFor(i),
}));

describe("map store", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "map-store-"));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("finds a map by its normalized factor", async () => {
    const store = createMapStore();
    await store.save("  Coffee Culture ", scores);
    const hit = await store.get("coffee   culture");
    expect(hit?.factor).toBe("Coffee Culture");
    expect(storedScores(hit)).toEqual(scores);
    expect(await store.get("tea culture")).toBeNull();
    expect(await store.get("   ")).toBeNull();
  });

  it("keeps maps on disk across restarts", async () => {
    await createMapStore({ dir }).save("Coffee culture", scores);
    expect(await readdir(dir)).toHaveLength(1);
    const restarted = createMapStore({ dir });
    expect(storedScores(await restarted.get("COFFEE CULTURE"))).toEqual(scores);
  });

  it("ignores corrupt files", async () => {
    const store = createMapStore({ dir });
    await store.save("coffee", scores);
    const [file] = await readdir(dir);
    await writeFile(join(dir, file), "{not json");
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await createMapStore({ dir }).get("coffee")).toBeNull();
    errors.mockRestore();
  });

  it("forgets the least recently used map past its memory limit", async () => {
    const store = createMapStore({ memoryLimit: 2 });
    await store.save("a", scores);
    await store.save("b", scores);
    await store.get("a");
    await store.save("c", scores);
    expect(await store.get("a")).not.toBeNull();
    expect(await store.get("b")).toBeNull();
    expect(await store.get("c")).not.toBeNull();
  });

  it("still works from memory when the disk fails", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const store = createMapStore({ dir: join(dir, "file.txt", "nested") });
    await writeFile(join(dir, "file.txt"), "x");
    await store.save("coffee", scores);
    expect(storedScores(await store.get("coffee"))).toEqual(scores);
    expect(errors).toHaveBeenCalled();
    errors.mockRestore();
  });
});
