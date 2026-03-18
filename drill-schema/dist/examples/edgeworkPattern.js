/**
 * Edgework Figure-8
 *
 * Single player skates a figure-8 through the offensive zone, hitting each
 * faceoff circle and crossing through the slot. Exercises all major curve
 * shapes. No puck is required but one is added for puck-handling variation.
 *
 * Route: left_circle_top → left_dot → slot_high → right_dot → right_circle_top → right_point
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const edgeworkPattern = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Edgework Figure-8",
        objective: "Build edge control and body lean through repeated figure-8 curves in the offensive zone.",
        skillTags: ["edgework", "skating", "edges", "conditioning"],
        level: "youth",
        minPlayers: 1,
        maxPlayers: 4,
        iceSurface: "offensive_half",
    },
    players: [
        { id: "F1", role: "F", startZone: "left_circle_top", label: "F1" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // Sweep into the left circle, curling around the top
                { kind: "move", from: "left_circle_top", to: "left_dot", pathShape: "wide_arc_right", durationMs: 2000, movementType: "skate" },
                // Tight curl out of the dot toward the slot
                { kind: "move", from: "left_dot", to: "slot_high", pathShape: "tight_curl_left", durationMs: 1500, movementType: "skate" },
                // Skate straight across the slot to the right side
                { kind: "move", from: "slot_high", to: "right_dot", pathShape: "straight", durationMs: 1500, movementType: "skate" },
                // Sweep around the right circle
                { kind: "move", from: "right_dot", to: "right_circle_top", pathShape: "wide_arc_left", durationMs: 2000, movementType: "skate" },
                // Exit to the right point to complete the figure-8
                { kind: "move", from: "right_circle_top", to: "right_point", pathShape: "straight", durationMs: 1500, movementType: "skate" },
            ],
        },
    ],
    events: [],
};
//# sourceMappingURL=edgeworkPattern.js.map