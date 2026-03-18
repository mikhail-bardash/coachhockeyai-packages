/**
 * Motion trail rendering.
 *
 * Trails show where a player has been in the recent past by sampling their
 * position at N evenly-spaced time steps going backward from the current time.
 * The trail fades from full color (most recent) to transparent (oldest).
 *
 * Trails are derived entirely from the compiled spline — they are NOT authored
 * path shapes. The visual output adapts automatically to any speed or path.
 */
import type { XY } from "@coachhockeyai/drill-schema";
import type { RinkTransform } from "../rink/viewport.js";
export interface TrailOptions {
    readonly durationMs?: number;
    readonly samples?: number;
    readonly color: string;
}
/**
 * Build the trail point array for a player: N positions going backward from
 * `atMs`. The caller supplies a `samplePosition` function that returns the
 * player's XY at any time in [0, durationMs].
 *
 * Points are ordered oldest → newest (index 0 = oldest).
 */
export declare function buildTrailPoints(atMs: number, drillDurationMs: number, samplePosition: (ms: number) => XY, options: TrailOptions): readonly XY[];
export declare function renderTrail(ctx: CanvasRenderingContext2D, t: RinkTransform, points: readonly XY[], color: string): void;
//# sourceMappingURL=renderTrail.d.ts.map