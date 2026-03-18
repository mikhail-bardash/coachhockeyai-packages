/**
 * Path shape vocabulary v1 — semantic curve tokens for player movement.
 *
 * Each token is an instruction to the drill compiler, not a coordinate.
 * The compiler (Step 4) will translate each token into Catmull-Rom spline
 * control points based on the from/to zone pair and the surface context.
 *
 * Naming conventions:
 *   - "left" / "right" refer to authored rink space, not player travel direction:
 *       left  = toward lower y  (left side of the rink as authored)
 *       right = toward higher y (right side of the rink as authored)
 *     This is stable regardless of which direction the player is skating.
 *     The compiler offsets Catmull-Rom control points toward lower/higher y accordingly.
 *   - "wide" / "tight" describe the radius of curvature
 *   - "board_hug" means the player hugs the boards for the full route
 *   - "s_curve" produces a double-inflection path (e.g. a give-and-go pivot)
 *   - "diagonal_cut" is a straight line at an oblique angle across the zone
 *
 * This list is intentionally small. The AI must select from this vocabulary.
 * Raw control points are never authored.
 *
 * To add shapes in a future version: define ALL_PATH_SHAPES_V2 and bump
 * PATH_RESOLVER_VERSION. Never rename an existing token — saved drills depend
 * on stability.
 */

// ---------------------------------------------------------------------------
// Path shape list — single source of truth for the closed vocabulary
// ---------------------------------------------------------------------------

export const ALL_PATH_SHAPES = [
  /** Player skates in a straight line from from-zone to to-zone. */
  "straight",

  /** Gradual arc bowing toward the left side of the rink (lower y). */
  "wide_arc_left",

  /** Gradual arc bowing toward the right side of the rink (higher y). */
  "wide_arc_right",

  /** Tight curl bowing sharply toward the left side of the rink (lower y). e.g. curl off a circle. */
  "tight_curl_left",

  /** Tight curl bowing sharply toward the right side of the rink (higher y). */
  "tight_curl_right",

  /** Double-inflection S-shaped path — changes direction mid-route (e.g. give-and-go pivot). */
  "s_curve",

  /** Player routes along the left boards (lower y wall) for the full route. */
  "board_hug_left",

  /** Player routes along the right boards (higher y wall) for the full route. */
  "board_hug_right",

  /** Oblique straight-line cut across the zone (e.g. cross-ice backcheck, diagonal drive to net). */
  "diagonal_cut",
] as const;

/** Closed union of all valid path shape tokens. */
export type PathShape = (typeof ALL_PATH_SHAPES)[number];
