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

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Core sampler
// ---------------------------------------------------------------------------

/**
 * Sample a padded Catmull-Rom spline at normalized time t ∈ [0, 1].
 * controlPoints must have at least 4 entries (compiler guarantee).
 */
export function sampleSpline(
  controlPoints: readonly XY[],
  t: number,
): SplineSample {
  const n = controlPoints.length;
  const numSegments = n - 3;

  // Clamp t to [0, 1]
  const tc = t < 0 ? 0 : t > 1 ? 1 : t;

  // Map to segment index + local t
  const scaled = tc * numSegments;
  const seg = scaled >= numSegments ? numSegments - 1 : Math.floor(scaled);
  const lt = scaled - seg;

  const p0 = controlPoints[seg]!;
  const p1 = controlPoints[seg + 1]!;
  const p2 = controlPoints[seg + 2]!;
  const p3 = controlPoints[seg + 3]!;

  const lt2 = lt * lt;
  const lt3 = lt2 * lt;

  // Position
  const px = 0.5 * (
    2 * p1.x
    + (-p0.x + p2.x) * lt
    + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * lt2
    + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * lt3
  );
  const py = 0.5 * (
    2 * p1.y
    + (-p0.y + p2.y) * lt
    + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * lt2
    + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * lt3
  );

  // Tangent (dq/dt for local t, not accounting for the numSegments scaling)
  // The actual speed in rink-space is tangent * numSegments, but for facing
  // direction only the direction matters, so the scaling is irrelevant.
  const tx = 0.5 * (
    (-p0.x + p2.x)
    + (4 * p0.x - 10 * p1.x + 8 * p2.x - 2 * p3.x) * lt
    + (-3 * p0.x + 9 * p1.x - 9 * p2.x + 3 * p3.x) * lt2
  );
  const ty = 0.5 * (
    (-p0.y + p2.y)
    + (4 * p0.y - 10 * p1.y + 8 * p2.y - 2 * p3.y) * lt
    + (-3 * p0.y + 9 * p1.y - 9 * p2.y + 3 * p3.y) * lt2
  );

  return {
    position: { x: px, y: py },
    tangent: { x: tx, y: ty },
  };
}

// ---------------------------------------------------------------------------
// Facing angle helper
// ---------------------------------------------------------------------------

const TANGENT_EPSILON = 1e-4;
const FACING_SAMPLE_STEP = 0.01;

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
export function getFacingAngle(
  controlPoints: readonly XY[],
  t: number,
  movementType: "skate" | "skate_backward",
  fallbackAngle: number,
): number {
  let { tangent } = sampleSpline(controlPoints, t);

  if (Math.abs(tangent.x) < TANGENT_EPSILON && Math.abs(tangent.y) < TANGENT_EPSILON) {
    // Try a step forward
    const fwd = sampleSpline(controlPoints, Math.min(t + FACING_SAMPLE_STEP, 1));
    if (Math.abs(fwd.tangent.x) >= TANGENT_EPSILON || Math.abs(fwd.tangent.y) >= TANGENT_EPSILON) {
      tangent = fwd.tangent;
    } else {
      // Try a step backward
      const bwd = sampleSpline(controlPoints, Math.max(t - FACING_SAMPLE_STEP, 0));
      if (Math.abs(bwd.tangent.x) >= TANGENT_EPSILON || Math.abs(bwd.tangent.y) >= TANGENT_EPSILON) {
        tangent = bwd.tangent;
      } else {
        return fallbackAngle;
      }
    }
  }

  const angle = Math.atan2(tangent.y, tangent.x);
  return movementType === "skate_backward" ? angle + Math.PI : angle;
}
