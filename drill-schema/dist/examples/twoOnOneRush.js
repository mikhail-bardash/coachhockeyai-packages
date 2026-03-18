/**
 * 2-on-1 Rush
 *
 * F1 (puck carrier) and F2 attack the zone together against a lone defender D1.
 * D1 retreats backward from the blue line toward the crease, playing the pass.
 * F1 enters the zone wide left, dishes to F2 cutting right, F2 shoots.
 *
 * Tests the two-step receiver timing for F1's cross-ice pass (F2 is moving
 * into the zone when the puck is released).
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const twoOnOneRush = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "2-on-1 Rush",
        objective: "Attack a lone defender with a two-player rush and create a scoring chance.",
        skillTags: ["rush", "2-on-1", "passing", "shooting", "decision-making"],
        level: "hs",
        minPlayers: 3,
        maxPlayers: 3,
        iceSurface: "full_ice",
    },
    players: [
        { id: "F1", role: "C", startZone: "neutral_zone_left", label: "F1" },
        { id: "F2", role: "RW", startZone: "neutral_zone_right", label: "F2" },
        { id: "D1", role: "RD", startZone: "offensive_blue_line_center", label: "D1" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 carries through the neutral zone and enters wide left
                { kind: "move", from: "neutral_zone_left", to: "offensive_blue_line_left", pathShape: "diagonal_cut", durationMs: 4000, movementType: "skate" },
                // F1 drives inside after entering the zone
                { kind: "move", from: "offensive_blue_line_left", to: "left_dot", pathShape: "wide_arc_right", durationMs: 2500, movementType: "skate" },
            ],
        },
        {
            playerId: "F2",
            startAtMs: 0,
            segments: [
                // F2 rushes the right wing in parallel
                { kind: "move", from: "neutral_zone_right", to: "offensive_blue_line_right", pathShape: "diagonal_cut", durationMs: 4000, movementType: "skate" },
                // F2 cuts inside to the right dot
                { kind: "move", from: "offensive_blue_line_right", to: "right_dot", pathShape: "wide_arc_left", durationMs: 2500, movementType: "skate" },
            ],
        },
        {
            playerId: "D1",
            startAtMs: 0,
            segments: [
                // D1 retreats backward, giving ground while reading the play
                { kind: "move", from: "offensive_blue_line_center", to: "slot_high", pathShape: "straight", durationMs: 3000, movementType: "skate_backward" },
                { kind: "move", from: "slot_high", to: "crease", pathShape: "straight", durationMs: 2000, movementType: "skate_backward" },
            ],
        },
    ],
    events: [
        // F1 dishes cross-ice to F2 who is still carrying into the zone
        {
            kind: "pass",
            id: "e1",
            atMs: 5000,
            fromPlayer: "F1",
            toPlayer: "F2",
            passStyle: "forehand",
        },
        // F2 shoots off the catch from the right dot
        {
            kind: "shot",
            id: "e2",
            atMs: 7000,
            fromPlayer: "F2",
            target: "net",
            shotType: "wrist",
        },
    ],
};
//# sourceMappingURL=twoOnOneRush.js.map