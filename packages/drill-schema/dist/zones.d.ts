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
/** Normalized rink coordinate. x and y are both in the range [0, 100]. */
export interface XY {
    readonly x: number;
    readonly y: number;
}
export declare const ALL_ZONE_IDS: readonly ["center_ice", "neutral_zone_left", "neutral_zone_center", "neutral_zone_right", "bench_side_neutral", "far_side_neutral", "offensive_blue_line_left", "offensive_blue_line_center", "offensive_blue_line_right", "defensive_blue_line_left", "defensive_blue_line_center", "defensive_blue_line_right", "left_point", "center_point", "right_point", "left_wall_high", "right_wall_high", "left_wing_wall", "right_wing_wall", "left_circle_top", "right_circle_top", "left_dot", "right_dot", "left_hash", "right_hash", "left_circle_low", "right_circle_low", "slot_high", "slot_mid", "slot_low", "crease", "behind_net_left", "behind_net_center", "behind_net_right", "goal_line_left", "goal_line_right", "left_corner", "right_corner", "left_lane_mid", "right_lane_mid", "def_left_circle_top", "def_right_circle_top", "def_left_dot", "def_right_dot", "def_left_hash", "def_right_hash", "def_left_circle_low", "def_right_circle_low", "def_slot_high", "def_slot_mid", "def_slot_low", "def_crease", "def_behind_net_left", "def_behind_net_center", "def_behind_net_right", "def_goal_line_left", "def_goal_line_right", "def_left_corner", "def_right_corner", "def_left_lane_mid", "def_right_lane_mid"];
/** Closed union of all valid zone ID strings. */
export type ZoneId = (typeof ALL_ZONE_IDS)[number];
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
export declare const ZONE_MAP_V1: Readonly<Record<ZoneId, XY>>;
/**
 * Returns the normalized XY coordinate for a zone ID.
 * Throws if the zone is not in ZONE_MAP_V1 — this guards against
 * runtime values that bypass TypeScript (e.g. unvalidated JSON).
 */
export declare function resolveZoneToXY(zone: ZoneId): XY;
//# sourceMappingURL=zones.d.ts.map