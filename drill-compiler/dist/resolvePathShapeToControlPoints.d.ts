/**
 * resolvePathShapeToControlPoints
 *
 * Converts a PathShape token into a render-ready Catmull-Rom control point array.
 *
 * Left/right semantics are in authored rink space (not player-relative):
 *   left  = toward lower y  (left boards, y → 0)
 *   right = toward higher y (right boards, y → 100)
 *
 * Uniform control-point contract (applies to ALL path shapes):
 *   Every array follows the pattern: [P0, P0, ...interior_points, P1, P1]
 *   where P0 = from-zone anchor and P1 = to-zone anchor.
 *
 *   - The first two entries are always P0 (phantom start duplicate).
 *   - The last two entries are always P1 (phantom end duplicate).
 *   - Interior points are determined by the PathShape token.
 *   - The curve always starts at P0 and ends at P1. No exceptions.
 *
 *   Array lengths by shape family:
 *     4 points (1 CR segment): straight, diagonal_cut
 *     5 points (2 CR segments): wide_arc_left/right, tight_curl_left/right
 *     6 points (3 CR segments): s_curve, board_hug_left/right
 *
 *   Renderer contract:
 *     - Number of Catmull-Rom segments = array.length - 3
 *     - Sample t ∈ [0, 1] uniformly across all segments
 *     - No padding or length checks needed
 *
 * Bounds:
 *   - P0 and P1 come from ZONE_MAP_V1 and are guaranteed to be in [0, 100]
 *   - All generated interior points are clamped to [0, 100] before being returned
 */
import type { XY, PathShape } from "@coachhockeyai/drill-schema";
/**
 * Resolves a PathShape token into a Catmull-Rom-ready control point array.
 *
 * All arrays follow [P0, P0, ...interior, P1, P1].
 * The renderer must not extend or modify these arrays.
 */
export declare function resolvePathShapeToControlPoints(from: XY, to: XY, shape: PathShape): readonly XY[];
//# sourceMappingURL=resolvePathShapeToControlPoints.d.ts.map