import { NextResponse } from "next/server";
import { describeError, scoreCountries, statusForErrorCode } from "@/lib/jev-client";
import { MAX_FACTOR_TEXT_LENGTH } from "@/lib/limits";
import { mapKey } from "@/lib/map/cache";
import type { CountryScore } from "@/lib/map/questions";
import { mapStore, storedScores } from "@/lib/map/store";
import type { MapScoreErrorBody, MapScoreResponseBody } from "@/lib/types";
import { clientIp } from "@/lib/usage-budget";

export const dynamic = "force-dynamic";

/**
 * Factors being scored right now, so two visitors asking for the same new
 * factor share one call. Not tied to either request: if the first visitor
 * leaves, the call still finishes and the map is stored for the second.
 */
const inFlight = new Map<string, Promise<CountryScore[]>>();

function invalid(error: string) {
  const body: MapScoreErrorBody = { error, code: "invalid" };
  return NextResponse.json(body, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalid("Invalid JSON body");
  }

  const factor = (body as { factor?: unknown } | null)?.factor;
  if (typeof factor !== "string" || factor.trim().length === 0) {
    return invalid("Enter a factor to score.");
  }
  const trimmed = factor.trim();
  if (trimmed.length > MAX_FACTOR_TEXT_LENGTH) {
    return invalid(`Keep the factor under ${MAX_FACTOR_TEXT_LENGTH} characters.`);
  }

  // A factor someone already scored is free: no quota, no call.
  const stored = storedScores(await mapStore.get(trimmed));
  if (stored) {
    const result: MapScoreResponseBody = { scores: stored, cached: true };
    return NextResponse.json(result);
  }

  const key = mapKey(trimmed);
  let pending = inFlight.get(key);
  if (!pending) {
    pending = scoreCountries(trimmed, clientIp(request))
      .then(async ({ scores }) => {
        if (scores.length > 0) await mapStore.save(trimmed, scores);
        return scores;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
  }

  try {
    const result: MapScoreResponseBody = { scores: await pending, cached: false };
    return NextResponse.json(result);
  } catch (err) {
    const errorBody = describeError(err);
    return NextResponse.json(errorBody, { status: statusForErrorCode(errorBody.code) });
  }
}
