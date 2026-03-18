/**
 * Zone vocabulary v1 — canonical named rink locations for DrillSpec authoring.
 *
 * Authored coordinate convention (ZONE_MAP_VERSION = 1):
 *   x: 0 → 100  defending-end boards → attacking-end boards
 *   y: 0 → 100  left boards → right boards (from the attacking team's perspective)
 *   Center of rink: { x: 50, y: 50 }
 *
 * Authored drills assume a left-to-right attacking direction.
 * Zone names are absolute in authored space — "left_dot" is always the
 * left faceoff dot in the attacking zone, regardless of which team is attacking.
 * The renderer is responsible for any end-flip needed at display time.
 *
 * These are anchor points for drill authoring — they represent meaningful
 * coaching landmarks, not dense motion paths. This map also serves as a
 * reference for any authoring or educational UI that visualizes named rink zones.
 *
 * The AI must only use zone IDs from ALL_ZONE_IDS. Raw x/y coordinates
 * are never authored; they are resolved at compile time from this map.
 *
 * To add zones in a future version: define ZONE_MAP_V2 and bump ZONE_MAP_VERSION.
 * Never remove or rename an existing zone ID — saved drills depend on stability.
 */

// ---------------------------------------------------------------------------
// Coordinate type
// ---------------------------------------------------------------------------

/** Normalized rink coordinate. x and y are both in the range [0, 100]. */
export interface XY {
  readonly x: number;
  readonly y: number;
}

// ---------------------------------------------------------------------------
// Zone ID list — single source of truth for the closed vocabulary
// ---------------------------------------------------------------------------

export const ALL_ZONE_IDS = [
  // Center ice
  "center_ice",

  // Neutral zone — lateral positions at the red line
  "neutral_zone_left",
  "neutral_zone_center",
  "neutral_zone_right",

  // Bench side / far side of neutral zone (for line changes, board-side positioning)
  "bench_side_neutral",
  "far_side_neutral",

  // Offensive blue line — entry/exit points at the attacking blue line
  "offensive_blue_line_left",
  "offensive_blue_line_center",
  "offensive_blue_line_right",

  // Defensive blue line — entry/exit points at the defending blue line
  "defensive_blue_line_left",
  "defensive_blue_line_center",
  "defensive_blue_line_right",

  // Offensive zone points (D-men at the blue line for shooting)
  "left_point",
  "center_point",
  "right_point",

  // High walls — board positions level with the blue line
  "left_wall_high",
  "right_wall_high",

  // Wing walls — board positions in the mid offensive zone
  "left_wing_wall",
  "right_wing_wall",

  // Faceoff circle tops — entry points to offensive zone circles
  "left_circle_top",
  "right_circle_top",

  // Faceoff dots — canonical offensive zone faceoff positions
  "left_dot",
  "right_dot",

  // Hash marks — inside the faceoff circle, between dot and crease
  "left_hash",
  "right_hash",

  // Circle lows — bottom of each faceoff circle, near the goal line
  "left_circle_low",
  "right_circle_low",

  // Slot — central scoring area in front of the net
  "slot_high",
  "slot_mid",
  "slot_low",

  // Crease — directly in front of the net
  "crease",

  // Behind the net
  "behind_net_left",
  "behind_net_center",
  "behind_net_right",

  // Goal line — lateral positions on the goal line
  "goal_line_left",
  "goal_line_right",

  // Corners — deep corner board positions
  "left_corner",
  "right_corner",

  // Mid-lane — mid-zone lanes between dot and slot (for shooting lanes, drives)
  "left_lane_mid",
  "right_lane_mid",

  // ── Defensive-zone deep anchors (Step 6.5) ──────────────────────────────
  // Mirror of the offensive-zone deep anchors above, using the same authored
  // coordinate convention (x=100-x_off, y unchanged).
  // Naming: "def_" prefix + the matching offensive-zone name.
  // Use these for breakouts, puck retrievals, and defensive-zone coverage drills.

  // Defensive faceoff circle tops
  "def_left_circle_top",
  "def_right_circle_top",

  // Defensive faceoff dots
  "def_left_dot",
  "def_right_dot",

  // Defensive hash marks
  "def_left_hash",
  "def_right_hash",

  // Defensive circle lows
  "def_left_circle_low",
  "def_right_circle_low",

  // Defensive slot — the area in front of the defending net
  "def_slot_high",
  "def_slot_mid",
  "def_slot_low",

  // Defensive crease
  "def_crease",

  // Defensive behind-the-net positions (wheel routes, puck retrievals)
  "def_behind_net_left",
  "def_behind_net_center",
  "def_behind_net_right",

  // Defensive goal line — lateral positions on the defensive goal line
  "def_goal_line_left",
  "def_goal_line_right",

  // Defensive corners
  "def_left_corner",
  "def_right_corner",

  // Defensive mid-lane — outlet-pass landing strips, wing-lane breakout positions
  "def_left_lane_mid",
  "def_right_lane_mid",
] as const;

/** Closed union of all valid zone ID strings. */
export type ZoneId = (typeof ALL_ZONE_IDS)[number];

// ---------------------------------------------------------------------------
// Zone coordinate map v1
// ---------------------------------------------------------------------------

/**
 * Normalized anchor coordinates for every zone ID.
 *
 * Positions preserve true NHL 200×85 ft proportions while being
 * expressed as percentages. Blue lines sit at x=25/75 (simplified
 * from strict feet for visual balance at all screen sizes).
 *
 * These values are stable. Changing a coordinate here changes playback
 * for every saved drill that references that zone — bump ZONE_MAP_VERSION
 * and provide a migration path before doing so.
 */
export const ZONE_MAP_V1: Readonly<Record<ZoneId, XY>> = {
  // --- Center ---
  center_ice:               { x: 50, y: 50 },

  // --- Neutral zone ---
  neutral_zone_left:        { x: 50, y: 30 },
  neutral_zone_center:      { x: 50, y: 50 },
  neutral_zone_right:       { x: 50, y: 70 },
  bench_side_neutral:       { x: 50, y: 15 },
  far_side_neutral:         { x: 50, y: 85 },

  // --- Blue lines ---
  offensive_blue_line_left:   { x: 75, y: 30 },
  offensive_blue_line_center: { x: 75, y: 50 },
  offensive_blue_line_right:  { x: 75, y: 70 },

  defensive_blue_line_left:   { x: 25, y: 30 },
  defensive_blue_line_center: { x: 25, y: 50 },
  defensive_blue_line_right:  { x: 25, y: 70 },

  // --- Offensive zone high ---
  left_point:               { x: 82, y: 28 },
  center_point:             { x: 82, y: 50 },
  right_point:              { x: 82, y: 72 },

  left_wall_high:           { x: 82, y: 12 },
  right_wall_high:          { x: 82, y: 88 },

  left_wing_wall:           { x: 70, y: 10 },
  right_wing_wall:          { x: 70, y: 90 },

  // --- Faceoff circles ---
  left_circle_top:          { x: 73, y: 35 },
  right_circle_top:         { x: 73, y: 65 },

  left_dot:                 { x: 80, y: 38 },
  right_dot:                { x: 80, y: 62 },

  left_hash:                { x: 84, y: 34 },
  right_hash:               { x: 84, y: 66 },

  left_circle_low:          { x: 88, y: 36 },
  right_circle_low:         { x: 88, y: 64 },

  // --- Slot ---
  slot_high:                { x: 83, y: 50 },
  slot_mid:                 { x: 88, y: 50 },
  slot_low:                 { x: 92, y: 50 },

  // --- Crease + net ---
  crease:                   { x: 96, y: 50 },

  // --- Behind the net ---
  behind_net_left:          { x: 98, y: 42 },
  behind_net_center:        { x: 99, y: 50 },
  behind_net_right:         { x: 98, y: 58 },

  // --- Goal line ---
  goal_line_left:           { x: 94, y: 34 },
  goal_line_right:          { x: 94, y: 66 },

  // --- Corners ---
  left_corner:              { x: 94, y: 12 },
  right_corner:             { x: 94, y: 88 },

  // --- Mid-lane ---
  left_lane_mid:            { x: 78, y: 44 },
  right_lane_mid:           { x: 78, y: 56 },

  // --- Defensive zone deep anchors (Step 6.5) — x = 100 - x_off, y unchanged ---
  def_left_circle_top:      { x: 27, y: 35 },
  def_right_circle_top:     { x: 27, y: 65 },

  def_left_dot:             { x: 20, y: 38 },
  def_right_dot:            { x: 20, y: 62 },

  def_left_hash:            { x: 16, y: 34 },
  def_right_hash:           { x: 16, y: 66 },

  def_left_circle_low:      { x: 12, y: 36 },
  def_right_circle_low:     { x: 12, y: 64 },

  def_slot_high:            { x: 17, y: 50 },
  def_slot_mid:             { x: 12, y: 50 },
  def_slot_low:             { x:  8, y: 50 },

  def_crease:               { x:  4, y: 50 },

  def_behind_net_left:      { x:  2, y: 42 },
  def_behind_net_center:    { x:  1, y: 50 },
  def_behind_net_right:     { x:  2, y: 58 },

  def_goal_line_left:       { x:  6, y: 34 },
  def_goal_line_right:      { x:  6, y: 66 },

  def_left_corner:          { x:  6, y: 12 },
  def_right_corner:         { x:  6, y: 88 },

  def_left_lane_mid:        { x: 22, y: 44 },
  def_right_lane_mid:       { x: 22, y: 56 },
};

// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------

/**
 * Returns the normalized XY coordinate for a zone ID.
 * Throws if the zone is not in ZONE_MAP_V1 — this guards against
 * runtime values that bypass TypeScript (e.g. unvalidated JSON).
 */
export function resolveZoneToXY(zone: ZoneId): XY {
  const xy = ZONE_MAP_V1[zone] as XY | undefined;
  if (xy === undefined) {
    throw new Error(`[drill-schema] Unknown zone id: "${zone}". Validate input against ALL_ZONE_IDS before resolving.`);
  }
  return xy;
}
