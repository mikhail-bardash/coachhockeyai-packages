/**
 * Breakout Support Pattern (D-to-D + Outlet)
 *
 * Classic five-man breakout support structure. D2 retrieves behind the net and
 * D-to-D's to D1 at the left dot. D1 walks up and hits F1 (right wing) with a
 * breakout pass through the neutral zone. F2 (left wing) swings wide as a second
 * option. F3 (center) drives the middle lane hard for a potential seam pass.
 *
 * Exercises def_left_dot, def_right_dot, def_behind_net_center, and the
 * defensive_blue_line anchors in a realistic breakout timing structure.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const breakoutSupportPattern = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Breakout Support Pattern",
        objective: "Execute a D-to-D breakout with forwards supporting wide and through the middle.",
        skillTags: ["breakout", "d-to-d", "support", "outlet-pass", "transition", "d-zone"],
        level: "hs",
        minPlayers: 5,
        maxPlayers: 5,
        iceSurface: "full_ice",
        descriptionStyleHint: "technical",
    },
    players: [
        { id: "D1", role: "LD", startZone: "def_left_dot", label: "D1" },
        { id: "D2", role: "RD", startZone: "def_behind_net_center", label: "D2" },
        { id: "F1", role: "RW", startZone: "def_right_dot", label: "F1" },
        { id: "F2", role: "LW", startZone: "def_left_corner", label: "F2" },
        { id: "F3", role: "C", startZone: "def_slot_high", label: "F3" },
    ],
    puck: { ownerPlayerId: "D2" },
    timelines: [
        {
            playerId: "D1",
            startAtMs: 0,
            segments: [
                // D1 holds at the left dot waiting for the D-to-D pass
                { kind: "hold", at: "def_left_dot", durationMs: 2000 },
                // D1 walks up toward the blue line with the puck after receiving
                {
                    kind: "move",
                    from: "def_left_dot",
                    to: "defensive_blue_line_left",
                    pathShape: "diagonal_cut",
                    durationMs: 2000,
                    movementType: "skate",
                },
                // D1 holds at the blue line to make the breakout pass
                { kind: "hold", at: "defensive_blue_line_left", durationMs: 1000 },
            ],
        },
        {
            playerId: "D2",
            startAtMs: 0,
            segments: [
                // D2 carries from behind the net to the right dot
                {
                    kind: "move",
                    from: "def_behind_net_center",
                    to: "def_right_dot",
                    pathShape: "wide_arc_right",
                    durationMs: 2000,
                    movementType: "skate",
                },
                // D2 holds — the D-to-D has gone to D1 at this point
                { kind: "hold", at: "def_right_dot", durationMs: 3000 },
            ],
        },
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 holds briefly as a second D-to-D option, then bursts up the right wing
                { kind: "hold", at: "def_right_dot", durationMs: 2500 },
                {
                    kind: "move",
                    from: "def_right_dot",
                    to: "neutral_zone_right",
                    pathShape: "diagonal_cut",
                    durationMs: 2500,
                    movementType: "skate",
                },
            ],
        },
        {
            playerId: "F2",
            startAtMs: 0,
            segments: [
                // F2 swings wide from the left corner up the left boards
                {
                    kind: "move",
                    from: "def_left_corner",
                    to: "def_left_lane_mid",
                    pathShape: "board_hug_left",
                    durationMs: 2000,
                    movementType: "skate",
                },
                {
                    kind: "move",
                    from: "def_left_lane_mid",
                    to: "neutral_zone_left",
                    pathShape: "straight",
                    durationMs: 2000,
                    movementType: "skate",
                },
                { kind: "hold", at: "neutral_zone_left", durationMs: 1000 },
            ],
        },
        {
            playerId: "F3",
            startAtMs: 0,
            segments: [
                // F3 drives through the middle lane — first option on the breakout outlet
                {
                    kind: "move",
                    from: "def_slot_high",
                    to: "defensive_blue_line_center",
                    pathShape: "straight",
                    durationMs: 2500,
                    movementType: "skate",
                },
                {
                    kind: "move",
                    from: "defensive_blue_line_center",
                    to: "neutral_zone_center",
                    pathShape: "straight",
                    durationMs: 2500,
                    movementType: "skate",
                },
            ],
        },
    ],
    events: [
        // D2 passes across to D1 at the left dot
        {
            kind: "pass",
            id: "e1",
            atMs: 1800,
            fromPlayer: "D2",
            toPlayer: "D1",
            passStyle: "forehand",
            arrivalZone: "def_left_dot",
        },
        // D1 hits F1 breaking out up the right wing
        {
            kind: "pass",
            id: "e2",
            atMs: 4200,
            fromPlayer: "D1",
            toPlayer: "F1",
            passStyle: "forehand",
            arrivalZone: "neutral_zone_right",
        },
    ],
};
//# sourceMappingURL=breakoutSupportPattern.js.map