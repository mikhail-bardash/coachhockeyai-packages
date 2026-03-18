/**
 * Puck flight compilation helpers.
 *
 * Responsible for converting pass/shot events into CompiledPuckFlight objects
 * and asserting the sort/non-overlap invariants the renderer depends on.
 */

import type {
  DrillEvent,
  CompiledPuckFlight,
  XY,
} from "@coachhockeyai/drill-schema";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/**
 * Default puck travel speeds in normalized rink coordinate units per second.
 * (Rink is 0–100 in both axes, so "25 units/sec" means crossing the full rink
 * width in ~4 seconds, which is broadly sensible for hockey.)
 */
const PASS_SPEED_UNITS_PER_SEC = 25;
const SHOT_SPEED_UNITS_PER_SEC = 45;

/** Clamp ranges for derived flight durations (ms). */
const PASS_MIN_MS = 200;
const PASS_MAX_MS = 2000;
const SHOT_MIN_MS = 150;
const SHOT_MAX_MS = 800;

/**
 * Default attacking net position in authored rink space.
 * Used as endXY for shot events that have no explicit releaseZone.
 * x=98 places it just behind the crease (crease ≈ x=96, boards ≈ x=100).
 */
export const NET_XY: XY = { x: 98, y: 50 };

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function euclidean(a: XY, b: XY): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function deriveDurationMs(

  distance: number,
  speedUnitsPerSec: number,
  minMs: number,
  maxMs: number,
): number {
  const ms = (distance / speedUnitsPerSec) * 1000;
  return Math.max(minMs, Math.min(maxMs, ms));
}

// ---------------------------------------------------------------------------
// Exported duration helper
// ---------------------------------------------------------------------------

/**
 * Estimates pass flight duration in milliseconds from the Euclidean distance
 * between passer and receiver in normalized rink coordinates.
 *
 * Exported so compileDrillSpec can use it for two-step pass destination timing
 * without duplicating the speed/clamp constants.
 */
export function derivePassDurationMs(distance: number): number {
  return deriveDurationMs(distance, PASS_SPEED_UNITS_PER_SEC, PASS_MIN_MS, PASS_MAX_MS);
}

// ---------------------------------------------------------------------------
// Flight compilation
// ---------------------------------------------------------------------------

/**
 * Compiles a single pass or shot event into a CompiledPuckFlight.
 *
 * `fromXY` — puck position at event.atMs (caller resolves from player track)
 * `toXY`   — puck destination (caller resolves from arrivalZone, toPlayer, or NET_XY)
 *
 * durationMs uses the authored value if present; otherwise derives from distance.
 */
export function compilePuckFlight(
  event: DrillEvent,
  fromXY: XY,
  toXY: XY,
): CompiledPuckFlight {
  const distance = euclidean(fromXY, toXY);

  if (event.kind === "pass") {
    const durationMs =
      event.durationMs ??
      deriveDurationMs(distance, PASS_SPEED_UNITS_PER_SEC, PASS_MIN_MS, PASS_MAX_MS);
    return {
      id: event.id,
      kind: "pass",
      startAtMs: event.atMs,
      endAtMs: event.atMs + durationMs,
      fromPlayer: event.fromPlayer,
      toPlayer: event.toPlayer,
      startXY: fromXY,
      endXY: toXY,
    };
  } else {
    // shot
    const durationMs =
      event.durationMs ??
      deriveDurationMs(distance, SHOT_SPEED_UNITS_PER_SEC, SHOT_MIN_MS, SHOT_MAX_MS);
    return {
      id: event.id,
      kind: "shot",
      startAtMs: event.atMs,
      endAtMs: event.atMs + durationMs,
      fromPlayer: event.fromPlayer,
      // toPlayer intentionally absent — puck exits play
      startXY: fromXY,
      endXY: toXY,
    };
  }
}

// ---------------------------------------------------------------------------
// Invariant assertion
// ---------------------------------------------------------------------------

/**
 * Asserts that `flights` is sorted by startAtMs ascending and contains no
 * overlapping time windows.
 *
 * Throws a clear Error if either invariant is violated.
 * Call this after sorting and before storing flights on CompiledDrill.
 */
export function assertNoOverlappingFlights(
  flights: readonly CompiledPuckFlight[],
): void {
  for (let i = 0; i < flights.length - 1; i++) {
    const curr = flights[i];
    const next = flights[i + 1];
    if (!curr || !next) continue;

    if (curr.startAtMs > next.startAtMs) {
      // Should not happen after sorting — guard against caller error
      throw new Error(
        `[drill-compiler] puckFlights are not sorted: ` +
          `"${curr.id}" starts at ${curr.startAtMs}ms but "${next.id}" starts at ${next.startAtMs}ms`,
      );
    }

    if (curr.endAtMs > next.startAtMs) {
      throw new Error(
        `[drill-compiler] Overlapping puck flights: ` +
          `"${curr.id}" ends at ${curr.endAtMs}ms but "${next.id}" starts at ${next.startAtMs}ms. ` +
          `A player cannot pass or shoot while another flight is in progress.`,
      );
    }
  }
}
