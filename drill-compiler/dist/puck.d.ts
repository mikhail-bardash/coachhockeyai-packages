/**
 * Puck flight compilation helpers.
 *
 * Responsible for converting pass/shot events into CompiledPuckFlight objects
 * and asserting the sort/non-overlap invariants the renderer depends on.
 */
import type { DrillEvent, CompiledPuckFlight, XY } from "@coachhockeyai/drill-schema";
/**
 * Default attacking net position in authored rink space.
 * Used as endXY for shot events that have no explicit releaseZone.
 * x=98 places it just behind the crease (crease ≈ x=96, boards ≈ x=100).
 */
export declare const NET_XY: XY;
/**
 * Estimates pass flight duration in milliseconds from the Euclidean distance
 * between passer and receiver in normalized rink coordinates.
 *
 * Exported so compileDrillSpec can use it for two-step pass destination timing
 * without duplicating the speed/clamp constants.
 */
export declare function derivePassDurationMs(distance: number): number;
/**
 * Compiles a single pass or shot event into a CompiledPuckFlight.
 *
 * `fromXY` — puck position at event.atMs (caller resolves from player track)
 * `toXY`   — puck destination (caller resolves from arrivalZone, toPlayer, or NET_XY)
 *
 * durationMs uses the authored value if present; otherwise derives from distance.
 */
export declare function compilePuckFlight(event: DrillEvent, fromXY: XY, toXY: XY): CompiledPuckFlight;
/**
 * Asserts that `flights` is sorted by startAtMs ascending and contains no
 * overlapping time windows.
 *
 * Throws a clear Error if either invariant is violated.
 * Call this after sorting and before storing flights on CompiledDrill.
 */
export declare function assertNoOverlappingFlights(flights: readonly CompiledPuckFlight[]): void;
//# sourceMappingURL=puck.d.ts.map