/**
 * Board Cycle + Net Drive
 *
 * Three-player offensive zone possession sequence:
 * - D1 carries puck along the right boards from behind the net toward the point.
 * - F1 drives hard from the right circle to the crease (net drive timing).
 * - F2 holds the weak side at the left hash for a late shot if D1 reverses.
 *
 * Exercises board_hug_right for D1 and a diagonal net drive for F1.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const boardCycleNetDrive = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Board Cycle + Net Drive",
        objective: "Generate a net-front chance by timing a net drive with a board carry from behind the net.",
        skillTags: ["cycle", "net-drive", "board-play", "timing"],
        level: "hs",
        minPlayers: 3,
        maxPlayers: 5,
        iceSurface: "offensive_half",
    },
    players: [
        { id: "D1", role: "RD", startZone: "behind_net_right", label: "D1" },
        { id: "F1", role: "RW", startZone: "right_circle_top", label: "F1" },
        { id: "F2", role: "LW", startZone: "left_hash", label: "F2" },
    ],
    puck: { ownerPlayerId: "D1" },
    timelines: [
        {
            playerId: "D1",
            startAtMs: 0,
            segments: [
                // D1 walks the puck from behind the net along the right boards
                { kind: "move", from: "behind_net_right", to: "right_circle_low", pathShape: "board_hug_right", durationMs: 2000, movementType: "skate" },
                // D1 continues up the right wall toward the point
                { kind: "move", from: "right_circle_low", to: "right_wing_wall", pathShape: "board_hug_right", durationMs: 2000, movementType: "skate" },
                // D1 holds to read the play
                { kind: "hold", at: "right_wing_wall", durationMs: 1500 },
            ],
        },
        {
            playerId: "F1",
            startAtMs: 500,
            segments: [
                // F1 times the drive to arrive at the crease as D1 passes
                { kind: "move", from: "right_circle_top", to: "right_hash", pathShape: "tight_curl_right", durationMs: 2000, movementType: "skate" },
                { kind: "move", from: "right_hash", to: "crease", pathShape: "diagonal_cut", durationMs: 1500, movementType: "skate" },
            ],
        },
        {
            playerId: "F2",
            startAtMs: 0,
            segments: [
                // F2 holds the weak side as a shooting option if the play reverses
                { kind: "hold", at: "left_hash", durationMs: 5500 },
            ],
        },
    ],
    events: [
        // D1 passes to F1 who has just arrived at the crease
        {
            kind: "pass",
            id: "e1",
            atMs: 4500,
            fromPlayer: "D1",
            toPlayer: "F1",
            passStyle: "forehand",
            arrivalZone: "crease",
        },
        // F1 tips or redirects — must fire after the pass arrives (~6408ms)
        {
            kind: "shot",
            id: "e2",
            atMs: 6700,
            fromPlayer: "F1",
            target: "net",
            shotType: "backhand",
        },
    ],
};
//# sourceMappingURL=boardCycleNetDrive.js.map