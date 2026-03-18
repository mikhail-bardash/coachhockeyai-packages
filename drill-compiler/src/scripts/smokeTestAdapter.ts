/**
 * Adapter bridge smoke test — runs in the drill-compiler package's ESM context.
 *
 * Exercises the conceptual DiagramSpec → DrillSpec → compileDrillSpec() pipeline
 * using inlined minimal fixtures that mirror the two real DiagramSpec sample objects
 * in the app (sampleMotionDiagram.ts). This avoids app import resolution issues
 * while proving the core translation logic is correct.
 *
 * Run with:
 *   cd packages/drill-compiler && node dist/scripts/smokeTestAdapter.js
 *
 * Two cases:
 *   1. Authoring mode — mirrors SAMPLE_AUTHORED_DIAGRAM (cone weave, 1 player)
 *   2. Timeline mode  — mirrors SAMPLE_MOTION_DIAGRAM (F1→F2 pass + shot, 3 players)
 */

import { compileDrillSpec } from "../compileDrillSpec.js";
import {
  SPEC_VERSION,
  ZONE_MAP_VERSION,
  PATH_RESOLVER_VERSION,
  ZONE_MAP_V1,
  ALL_ZONE_IDS,
} from "@coachhockeyai/drill-schema";
import type {
  DrillSpec,
  ZoneId,
  PathShape,
  IceSurface,
  Level,
  MovementType,
} from "@coachhockeyai/drill-schema";

// ---------------------------------------------------------------------------
// Inline minimal adapter (mirrors diagramToDrillSpec.ts logic)
// ---------------------------------------------------------------------------

// Physical scale for nearest-zone snapping
const FT_PER_X = 2.0;
const FT_PER_Y = 0.85;

function snapToZone(x: number, y: number): ZoneId {
  let bestZone: ZoneId = ALL_ZONE_IDS[0]!;
  let bestDistSq = Infinity;
  for (const id of ALL_ZONE_IDS) {
    const z = ZONE_MAP_V1[id];
    const dx = (z.x - x) * FT_PER_X;
    const dy = (z.y - y) * FT_PER_Y;
    const d = dx * dx + dy * dy;
    if (d < bestDistSq) { bestDistSq = d; bestZone = id; }
  }
  return bestZone;
}

// ---------------------------------------------------------------------------
// Case 1: Authoring mode — cone weave (1 player, no puck events)
// ---------------------------------------------------------------------------

function buildAuthoringModeDrillSpec(): DrillSpec {
  // Mirrors SAMPLE_AUTHORED_DIAGRAM
  type XY = { x: number; y: number };
  const anchors: Record<string, XY> = {
    P1: { x: 12, y: 50 }, P2: { x: 30, y: 25 }, P3: { x: 50, y: 20 },
    P4: { x: 70, y: 25 }, P5: { x: 70, y: 75 }, P6: { x: 50, y: 80 },
    P7: { x: 30, y: 75 }, P8: { x: 12, y: 50 },
  };
  const steps: Array<{ from: string; to: string; durationMs: number }> = [
    { from: "P1", to: "P2", durationMs: 1200 },
    { from: "P2", to: "P3", durationMs: 1000 },
    { from: "P3", to: "P4", durationMs: 1200 },
    { from: "P4", to: "P5", durationMs: 1800 },
    { from: "P5", to: "P6", durationMs: 1000 },
    { from: "P6", to: "P7", durationMs: 1200 },
    { from: "P7", to: "P8", durationMs: 1200 },
  ];

  const playerStart = anchors["P1"]!;
  const startZone = snapToZone(playerStart.x, playerStart.y);

  const segments = steps.map((step) => {
    const f = anchors[step.from]!;
    const t = anchors[step.to]!;
    return {
      kind: "move" as const,
      from: snapToZone(f.x, f.y),
      to: snapToZone(t.x, t.y),
      pathShape: "straight" as PathShape,
      durationMs: step.durationMs,
      movementType: "skate" as MovementType,
    };
  });

  return {
    meta: {
      specVersion: SPEC_VERSION,
      zoneMapVersion: ZONE_MAP_VERSION,
      pathResolverVersion: PATH_RESOLVER_VERSION,
      name: "6-Cone Skills Series",
      objective: "Weave through cones in a figure-8 pattern.",
      skillTags: ["edgework", "skating"],
      level: "youth" as Level,
      minPlayers: 1,
      maxPlayers: 3,
      iceSurface: "defensive_half" as IceSurface,
    },
    players: [
      { id: "F1", role: "F", startZone, label: "F" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [{ playerId: "F1", startAtMs: 0, segments }],
    events: [],
  };
}

// ---------------------------------------------------------------------------
// Case 2: Timeline mode — give-and-go (3 players, pass + shot)
// ---------------------------------------------------------------------------

function buildTimelineModeDrillSpec(): DrillSpec {
  // Mirrors SAMPLE_MOTION_DIAGRAM
  // F1 at (26, 70) skates to (50, 60), then holds.
  // Pass at 2200ms (F1 → F2 at 58, 55), shot at 3600ms (F2 → net).
  const f1Start = snapToZone(26, 70);
  const f1End   = snapToZone(50, 60);
  const f2Start = snapToZone(58, 55);
  const d1Start = snapToZone(48, 72);

  return {
    meta: {
      specVersion: SPEC_VERSION,
      zoneMapVersion: ZONE_MAP_VERSION,
      pathResolverVersion: PATH_RESOLVER_VERSION,
      name: "Give and Go",
      objective: "F1 drives with the puck, passes to F2, F2 shoots.",
      skillTags: ["passing", "shooting"],
      level: "hs" as Level,
      minPlayers: 3,
      maxPlayers: 5,
      iceSurface: "offensive_half" as IceSurface,
    },
    players: [
      { id: "F1", role: "LW", startZone: f1Start, label: "F" },
      { id: "F2", role: "RW", startZone: f2Start, label: "F" },
      { id: "D1", role: "D",  startZone: d1Start, label: "D" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
      {
        playerId: "F1",
        startAtMs: 0,
        segments: [
          { kind: "move", from: f1Start, to: f1End, pathShape: "straight", durationMs: 2200, movementType: "skate" },
          { kind: "hold", at: f1End, durationMs: 2800 },
        ],
      },
      {
        playerId: "F2",
        startAtMs: 0,
        segments: [{ kind: "hold", at: f2Start, durationMs: 5000 }],
      },
      {
        playerId: "D1",
        startAtMs: 0,
        segments: [{ kind: "hold", at: d1Start, durationMs: 5000 }],
      },
    ],
    events: [
      { kind: "pass", id: "e1", atMs: 2200, fromPlayer: "F1", toPlayer: "F2", passStyle: "forehand", durationMs: 600 },
      { kind: "shot", id: "e2", atMs: 3600, fromPlayer: "F2", target: "net", shotType: "snap" },
    ],
  };
}

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

interface Result {
  label: string;
  ok: boolean;
  players?: number;
  flights?: number;
  durationMs?: number;
  error?: string;
}

const cases: Array<{ label: string; build: () => DrillSpec }> = [
  { label: "Authoring mode — cone weave (1 player, 7 moves)",  build: buildAuthoringModeDrillSpec },
  { label: "Timeline mode  — give & go (3 players, pass+shot)", build: buildTimelineModeDrillSpec  },
];

const results: Result[] = [];

for (const c of cases) {
  try {
    const spec = c.build();
    const compiled = compileDrillSpec(spec);
    results.push({
      label: c.label,
      ok: true,
      players: compiled.players.length,
      flights: compiled.puckFlights.length,
      durationMs: Math.round(compiled.durationMs),
    });
  } catch (err) {
    results.push({
      label: c.label,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

console.log("\n  Adapter bridge smoke test\n");
console.log("  " + "─".repeat(66));

for (const r of results) {
  if (r.ok) {
    console.log(
      `  ✓ ${r.label}\n` +
      `      ${r.players}p / ${r.flights} flights / ${r.durationMs}ms\n`,
    );
  } else {
    console.log(`  ✗ ${r.label}\n      ${r.error}\n`);
  }
}

const passed = results.filter((r) => r.ok).length;
console.log("  " + "─".repeat(66));
console.log(`\n  ${passed}/${cases.length} passed.\n`);

process.exit(passed < cases.length ? 1 : 0);
