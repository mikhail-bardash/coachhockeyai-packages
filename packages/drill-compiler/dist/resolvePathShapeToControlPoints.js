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
// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------
function lerp(a, b, t) {
    return a + (b - a) * t;
}
function euclidean(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
}
/** Clamps v to [0, 100] — the normalized rink coordinate range. */
function clamp(v) {
    return Math.max(0, Math.min(100, v));
}
/** Clamps both axes of a generated intermediate point to [0, 100]. */
function clampXY(pt) {
    return { x: clamp(pt.x), y: clamp(pt.y) };
}
// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------
/**
 * Resolves a PathShape token into a Catmull-Rom-ready control point array.
 *
 * All arrays follow [P0, P0, ...interior, P1, P1].
 * The renderer must not extend or modify these arrays.
 */
export function resolvePathShapeToControlPoints(from, to, shape) {
    const d = euclidean(from, to);
    switch (shape) {
        // -------------------------------------------------------------------------
        // straight — direct line.
        // No interior points. Phantom endpoints ensure tangents point along the route.
        // -------------------------------------------------------------------------
        case "straight":
            return [from, from, to, to];
        // -------------------------------------------------------------------------
        // diagonal_cut — oblique straight-line cut.
        // Geometrically identical to straight in v1. The token encodes authoring
        // intent; the compiler may distinguish entry/exit angles in a future version.
        // -------------------------------------------------------------------------
        case "diagonal_cut":
            return [from, from, to, to];
        // -------------------------------------------------------------------------
        // wide_arc_left — broad bow toward lower y (left boards in authored space).
        // One interior point at the 50% mark of the route, offset toward lower y.
        // -------------------------------------------------------------------------
        case "wide_arc_left": {
            const offset = Math.max(d * 0.35, 10);
            const mid = clampXY({
                x: lerp(from.x, to.x, 0.5),
                y: lerp(from.y, to.y, 0.5) - offset,
            });
            return [from, from, mid, to, to];
        }
        // -------------------------------------------------------------------------
        // wide_arc_right — broad bow toward higher y (right boards).
        // -------------------------------------------------------------------------
        case "wide_arc_right": {
            const offset = Math.max(d * 0.35, 10);
            const mid = clampXY({
                x: lerp(from.x, to.x, 0.5),
                y: lerp(from.y, to.y, 0.5) + offset,
            });
            return [from, from, mid, to, to];
        }
        // -------------------------------------------------------------------------
        // tight_curl_left — tighter bend toward lower y, peak at 35% along the route.
        // Earlier placement creates the early-bend feel of a curl off a circle.
        // -------------------------------------------------------------------------
        case "tight_curl_left": {
            const offset = Math.max(d * 0.2, 6);
            const curl = clampXY({
                x: lerp(from.x, to.x, 0.35),
                y: lerp(from.y, to.y, 0.35) - offset,
            });
            return [from, from, curl, to, to];
        }
        // -------------------------------------------------------------------------
        // tight_curl_right — tighter bend toward higher y.
        // -------------------------------------------------------------------------
        case "tight_curl_right": {
            const offset = Math.max(d * 0.2, 6);
            const curl = clampXY({
                x: lerp(from.x, to.x, 0.35),
                y: lerp(from.y, to.y, 0.35) + offset,
            });
            return [from, from, curl, to, to];
        }
        // -------------------------------------------------------------------------
        // s_curve — double-inflection path.
        // Two interior points: first bows left (lower y) at 33%, second bows right
        // (higher y) at 67%. Phantom endpoints ensure the curve passes through
        // the from/to zone anchors.
        // -------------------------------------------------------------------------
        case "s_curve": {
            const offset = Math.max(d * 0.22, 8);
            const p1 = clampXY({
                x: lerp(from.x, to.x, 0.33),
                y: lerp(from.y, to.y, 0.33) - offset,
            });
            const p2 = clampXY({
                x: lerp(from.x, to.x, 0.67),
                y: lerp(from.y, to.y, 0.67) + offset,
            });
            return [from, from, p1, p2, to, to];
        }
        // -------------------------------------------------------------------------
        // board_hug_left — route stays near the left boards (low y ≈ 5).
        // Interior points at 20% and 80% x-progress both sit at LEFT_Y.
        // Segment 1: from → p1 (approach left wall)
        // Segment 2: p1  → p2 (travel along the wall)
        // Segment 3: p2  → to  (exit the wall toward destination)
        // -------------------------------------------------------------------------
        case "board_hug_left": {
            const LEFT_Y = 5;
            const p1 = { x: lerp(from.x, to.x, 0.2), y: LEFT_Y };
            const p2 = { x: lerp(from.x, to.x, 0.8), y: LEFT_Y };
            return [from, from, p1, p2, to, to];
        }
        // -------------------------------------------------------------------------
        // board_hug_right — route stays near the right boards (high y ≈ 95).
        // -------------------------------------------------------------------------
        case "board_hug_right": {
            const RIGHT_Y = 95;
            const p1 = { x: lerp(from.x, to.x, 0.2), y: RIGHT_Y };
            const p2 = { x: lerp(from.x, to.x, 0.8), y: RIGHT_Y };
            return [from, from, p1, p2, to, to];
        }
        // Exhaustiveness check — TypeScript will error here if a new PathShape
        // is added to ALL_PATH_SHAPES without a corresponding case above.
        default: {
            const _exhaustive = shape;
            throw new Error(`[drill-compiler] Unhandled path shape: "${String(_exhaustive)}". ` +
                `Add a case to resolvePathShapeToControlPoints.`);
        }
    }
}
//# sourceMappingURL=resolvePathShapeToControlPoints.js.map