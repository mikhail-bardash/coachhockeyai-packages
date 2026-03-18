/**
 * Compile harness for all fixture DrillSpec objects.
 *
 * Run with:
 *   node --experimental-strip-types src/scripts/compileFixtures.ts
 * Or after build:
 *   node dist/scripts/compileFixtures.js
 *
 * Exits with code 1 if any fixture fails to compile.
 */

import { allFixtures } from "@coachhockeyai/drill-schema/examples";
import { compileDrillSpec } from "../compileDrillSpec.js";
import type { CompiledDrill } from "@coachhockeyai/drill-schema";

interface FixtureResult {
  name: string;
  ok: boolean;
  durationMs?: number;
  players?: number;
  tracks?: number;
  puckFlights?: number;
  totalControlPoints?: number;
  error?: string;
}

function summarise(drill: CompiledDrill): Omit<FixtureResult, "name" | "ok" | "error"> {
  const totalControlPoints = drill.tracks.reduce((acc, track) => {
    return (
      acc +
      track.segments.reduce((s, seg) => {
        return s + (seg.kind === "move" ? seg.controlPoints.length : 0);
      }, 0)
    );
  }, 0);

  return {
    durationMs: drill.durationMs,
    players: drill.players.length,
    tracks: drill.tracks.length,
    puckFlights: drill.puckFlights.length,
    totalControlPoints,
  };
}

const results: FixtureResult[] = [];
let failCount = 0;

for (const fixture of allFixtures) {
  const name = fixture.meta.name;
  try {
    const compiled = compileDrillSpec(fixture);
    results.push({ name, ok: true, ...summarise(compiled) });
  } catch (err) {
    failCount++;
    results.push({
      name,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

// ── Print table ──────────────────────────────────────────────────────────────

const COL = {
  name: 38,
  ok: 4,
  durationMs: 10,
  players: 7,
  flights: 7,
  pts: 6,
};

function pad(s: string, n: number): string {
  return s.length >= n ? s.slice(0, n) : s + " ".repeat(n - s.length);
}

console.log("");
console.log(
  pad("Fixture", COL.name) +
    pad("OK", COL.ok) +
    pad("Duration", COL.durationMs) +
    pad("Players", COL.players) +
    pad("Flights", COL.flights) +
    pad("Pts", COL.pts)
);
console.log("─".repeat(COL.name + COL.ok + COL.durationMs + COL.players + COL.flights + COL.pts));

for (const r of results) {
  if (r.ok) {
    console.log(
      pad(r.name, COL.name) +
        pad("✓", COL.ok) +
        pad(`${r.durationMs}ms`, COL.durationMs) +
        pad(String(r.players), COL.players) +
        pad(String(r.puckFlights), COL.flights) +
        pad(String(r.totalControlPoints), COL.pts)
    );
  } else {
    console.log(pad(r.name, COL.name) + pad("✗", COL.ok) + `ERROR: ${r.error ?? "unknown"}`);
  }
}

console.log("");
console.log(`${allFixtures.length - failCount}/${allFixtures.length} fixtures compiled successfully.`);

if (failCount > 0) {
  console.error(`\n${failCount} fixture(s) failed.`);
  process.exit(1);
}
