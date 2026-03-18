/**
 * Catmull-Rom spline sampler.
 *
 * The compiler produces control point arrays in the padded contract:
 *   [P0, P0, ...interior, Pn, Pn]
 *
 * Number of spline segments:
 *   numSegments = controlPoints.length - 3
 *
 * Each segment i uses four consecutive points:
 *   [points[i], points[i+1], points[i+2], points[i+3]]
 *
 * The Catmull-Rom formula for a segment, given P0..P3 and local t ∈ [0,1]:
 *   q(t) = 0.5 * (
 *      2·P1
 *    + (−P0 + P2)·t
 *    + (2·P0 − 5·P1 + 4·P2 − P3)·t²
 *    + (−P0 + 3·P1 − 3·P2 + P3)·t³
 *   )
 *
 * Tangent (derivative with respect to t):
 *   q'(t) = 0.5 * (
 *      (−P0 + P2)
 *    + (4·P0 − 10·P1 + 8·P2 − 2·P3)·t
 *    + (−3·P0 + 9·P1 − 9·P2 + 3·P3)·t²
 *   )
 *
 * Global t ∈ [0,1] is linearly mapped across all segments:
 *   segIndex = floor(t * numSegments)   (clamped to numSegments - 1)
 *   localT   = t * numSegments − segIndex
 *
 * The renderer calls sampleSpline() directly — do NOT re-pad control points.
 */
import type { XY } from "@coachhockeyai/drill-schema";
export interface SplineSample {
    /** Player position at t, in rink coordinates. */
    readonly position: XY;
    /**
     * Spline tangent vector at t (not normalized).
     * Use Math.atan2(tangent.y, tangent.x) for the facing angle.
     * May be near-zero at padded endpoints — see getFacingAngle().
     */
    readonly tangent: XY;
}
/**
 * Sample a padded Catmull-Rom spline at normalized time t ∈ [0, 1].
 * controlPoints must have at least 4 entries (compiler guarantee).
 */
export declare function sampleSpline(controlPoints: readonly XY[], t: number): SplineSample;
/**
 * Derive a facing angle (radians) from a spline at time t.
 *
 * When the tangent is near-zero (phantom endpoint padding produces flat
 * derivatives), probe up to two nearby positions to find a usable direction.
 * Falls back to `fallbackAngle` if no direction can be determined.
 *
 * movementType "skate_backward" adds π (180°) to face opposite the direction
 * of travel.
 */
export declare function getFacingAngle(controlPoints: readonly XY[], t: number, movementType: "skate" | "skate_backward", fallbackAngle: number): number;
//# sourceMappingURL=sampleSpline.d.ts.map