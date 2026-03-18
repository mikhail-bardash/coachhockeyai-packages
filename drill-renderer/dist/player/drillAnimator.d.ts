/**
 * drillAnimator — pure per-frame position resolver for SVG-based rendering.
 *
 * Unlike renderFrame() (which drives a canvas), getFrameAtMs() returns
 * normalized position data that any rendering layer can consume (e.g. SVG).
 *
 * Coordinates: normalized rink space [0, 100] — same as CompiledDrill XY.
 *
 * Used by the DrillEditor's SVG playback layer. Canvas-based rendering
 * should use renderFrame() directly.
 */
import type { CompiledDrill, XY } from "@coachhockeyai/drill-schema";
export interface AnimatorFrame {
    /** Normalized [0, 100] position for each player, keyed by playerId. */
    readonly playerPositions: ReadonlyMap<string, XY>;
    /**
     * Facing angle for each player in SVG bearing degrees:
     *   0° = up (toward top of rink), clockwise positive.
     *
     * Use directly as the `rotation` prop on PlayerToken / SVG rotate().
     * Updates every frame during playback; stationary players hold their last
     * known bearing.  Keyed by playerId.
     */
    readonly facingAngles: ReadonlyMap<string, number>;
    /** Normalized [0, 100] puck position and flight state. */
    readonly puck: {
        readonly position: XY;
        readonly inFlight: boolean;
    };
}
/**
 * Compute normalized positions and facing angles for all players and the puck
 * at `atMs`.
 *
 * @param drill        Compiled drill to sample.
 * @param atMs         Playback time in milliseconds. Clamped to [0, durationMs].
 * @param facingState  Optional mutable map of playerId → math-radians angle.
 *                     Mutated in place each call to carry the last known facing
 *                     angle into hold segments.  Pass the same Map instance on
 *                     every tick; reset (clear) when the drill changes.
 */
export declare function getFrameAtMs(drill: CompiledDrill, atMs: number, facingState?: Map<string, number>): AnimatorFrame;
//# sourceMappingURL=drillAnimator.d.ts.map