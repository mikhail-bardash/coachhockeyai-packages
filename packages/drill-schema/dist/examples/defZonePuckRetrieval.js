/**
 * Defensive Zone Puck Retrieval
 *
 * D1 retrieves a puck from the left corner, wheels behind the net, and
 * outlets to F1 who has swung to the right wing board. F2 supports in
 * the mid-lane as a second option.
 *
 * Exercises def_left_corner, def_behind_net_*, def_right_lane_mid, and
 * def_right_dot — the first fixture to use the Step 6.5 defensive anchors.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const defZonePuckRetrieval = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Defensive Zone Puck Retrieval",
        objective: "Retrieve a puck from the corner, wheel behind the net, and execute a clean breakout outlet.",
        skillTags: ["puck-retrieval", "breakout", "d-zone", "outlet-pass", "board-play"],
        level: "hs",
        minPlayers: 3,
        maxPlayers: 5,
        iceSurface: "full_ice",
        descriptionStyleHint: "technical",
    },
    players: [
        { id: "D1", role: "LD", startZone: "def_left_corner", label: "D1" },
        { id: "F1", role: "RW", startZone: "defensive_blue_line_right", label: "F1" },
        { id: "F2", role: "C", startZone: "defensive_blue_line_center", label: "F2" },
    ],
    puck: { ownerPlayerId: "D1" },
    timelines: [
        {
            playerId: "D1",
            startAtMs: 0,
            segments: [
                // D1 retrieves from the corner and wheels tight behind the net
                {
                    kind: "move",
                    from: "def_left_corner",
                    to: "def_behind_net_left",
                    pathShape: "board_hug_left",
                    durationMs: 2000,
                    movementType: "skate",
                },
                // D1 carries through behind the net to the right side
                {
                    kind: "move",
                    from: "def_behind_net_left",
                    to: "def_behind_net_right",
                    pathShape: "straight",
                    durationMs: 1500,
                    movementType: "skate",
                },
                // D1 curls up the right wall looking for the outlet
                {
                    kind: "move",
                    from: "def_behind_net_right",
                    to: "def_right_circle_low",
                    pathShape: "board_hug_right",
                    durationMs: 1500,
                    movementType: "skate",
                },
                // D1 holds briefly to make the pass
                { kind: "hold", at: "def_right_circle_low", durationMs: 500 },
            ],
        },
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 holds at the blue line early, then drives the right board
                { kind: "hold", at: "defensive_blue_line_right", durationMs: 2000 },
                {
                    kind: "move",
                    from: "defensive_blue_line_right",
                    to: "def_right_lane_mid",
                    pathShape: "diagonal_cut",
                    durationMs: 2500,
                    movementType: "skate",
                },
                // F1 holds as the outlet target
                { kind: "hold", at: "def_right_lane_mid", durationMs: 1000 },
            ],
        },
        {
            playerId: "F2",
            startAtMs: 0,
            segments: [
                // F2 holds center as a second outlet option
                { kind: "hold", at: "defensive_blue_line_center", durationMs: 5500 },
            ],
        },
    ],
    events: [
        // D1 outlets to F1 on the right wing
        {
            kind: "pass",
            id: "e1",
            atMs: 5500,
            fromPlayer: "D1",
            toPlayer: "F1",
            passStyle: "forehand",
            arrivalZone: "def_right_lane_mid",
        },
    ],
};
//# sourceMappingURL=defZonePuckRetrieval.js.map