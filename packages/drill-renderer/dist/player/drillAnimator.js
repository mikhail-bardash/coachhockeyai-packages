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
import { getPlayerPositionAtMs } from "./renderFrame.js";
import { getFacingAngle } from "./sampleSpline.js";
import { resolvePuckState } from "./renderPuck.js";
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
/**
 * Binary-search the segment array to find the active segment at `atMs`.
 * Mirrors renderFrame.ts findActiveSegment (kept private there).
 */
function findActiveSegment(segments, atMs) {
    let lo = 0;
    let hi = segments.length - 1;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        const seg = segments[mid];
        if (seg.endAtMs <= atMs)
            lo = mid + 1;
        else
            hi = mid;
    }
    return segments[lo];
}
/**
 * Convert a spline facing angle (radians, math convention: 0 = east, CCW+,
 * y-down screen space) to SVG bearing degrees (0 = north/up, CW+).
 *
 * The rink's normalized coordinate system has y increasing downward (screen
 * convention), so tangent.y > 0 means moving toward the bottom of the rink.
 *
 * Derivation:
 *   tx = cos(θ), ty = sin(θ) — tangent in screen-y-down space
 *   bearing = atan2(tx, -ty) * 180/π   (= θ·180/π + 90)
 */
function mathRadToBearingDeg(mathAngleRad) {
    return mathAngleRad * (180 / Math.PI) + 90;
}
// ---------------------------------------------------------------------------
// Frame resolver
// ---------------------------------------------------------------------------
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
export function getFrameAtMs(drill, atMs, facingState) {
    const clamped = Math.max(0, Math.min(drill.durationMs, atMs));
    // Resolve all player positions and facing angles
    const playerPositions = new Map();
    const facingAngles = new Map();
    for (const track of drill.tracks) {
        // Position (existing logic, unchanged)
        playerPositions.set(track.playerId, getPlayerPositionAtMs(track.segments, clamped));
        // Facing angle
        const seg = findActiveSegment(track.segments, clamped);
        // fallback: last known math-radian angle (0 = east if never set)
        const fallbackRad = facingState?.get(track.playerId) ?? 0;
        let mathAngleRad;
        if (seg.kind === "hold") {
            // Maintain last known direction while the player is stationary
            mathAngleRad = fallbackRad;
        }
        else {
            const duration = seg.endAtMs - seg.startAtMs;
            const t = duration > 0 ? (clamped - seg.startAtMs) / duration : 0;
            mathAngleRad = getFacingAngle(seg.controlPoints, t, seg.movementType, fallbackRad);
        }
        // Persist for the next frame's fallback
        facingState?.set(track.playerId, mathAngleRad);
        // Convert to bearing degrees for the SVG layer
        facingAngles.set(track.playerId, mathRadToBearingDeg(mathAngleRad));
    }
    // Resolve puck state (position + in-flight flag)
    const puckState = resolvePuckState(drill, clamped, playerPositions);
    return {
        playerPositions,
        facingAngles,
        puck: { position: puckState.position, inFlight: puckState.inFlight },
    };
}
//# sourceMappingURL=drillAnimator.js.map