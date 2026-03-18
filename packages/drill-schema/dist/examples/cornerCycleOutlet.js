/**
 * Corner Cycle + Outlet
 *
 * F1 retrieves the puck from the left corner, cycles behind the net to create
 * time and space, then outlets to D1 at the left point. D2 holds the weak side.
 *
 * Common offensive zone possession drill. Exercises board_hug_left for the
 * corner-to-behind-net carry.
 *
 * NOTE: This drill uses offensive-zone zones only. The current schema has no
 * defensive-zone zones (def_corner, def_behind_net, etc.) — breakout drills
 * from the defensive end cannot be expressed yet.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const cornerCycleOutlet = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Corner Cycle + Outlet",
        objective: "Retrieve possession from the corner, protect the puck behind the net, and outlet to the point.",
        skillTags: ["cycle", "puck-protection", "passing", "offensive-zone"],
        level: "youth",
        minPlayers: 3,
        maxPlayers: 6,
        iceSurface: "offensive_half",
    },
    players: [
        { id: "F1", role: "LW", startZone: "left_corner", label: "F1" },
        { id: "D1", role: "LD", startZone: "left_point", label: "D1" },
        { id: "D2", role: "RD", startZone: "right_point", label: "D2" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 hugs the left boards from corner toward the net
                { kind: "move", from: "left_corner", to: "behind_net_left", pathShape: "board_hug_left", durationMs: 2000, movementType: "skate" },
                // F1 slides across behind the net to find the outlet angle
                { kind: "move", from: "behind_net_left", to: "behind_net_center", pathShape: "straight", durationMs: 1000, movementType: "skate" },
                // F1 surveys options briefly before delivering
                { kind: "hold", at: "behind_net_center", durationMs: 1500 },
            ],
        },
        {
            playerId: "D1",
            startAtMs: 0,
            segments: [{ kind: "hold", at: "left_point", durationMs: 6000 }],
        },
        {
            playerId: "D2",
            startAtMs: 0,
            segments: [{ kind: "hold", at: "right_point", durationMs: 6000 }],
        },
    ],
    events: [
        // F1 outlets to D1 from behind the net
        {
            kind: "pass",
            id: "e1",
            atMs: 3800,
            fromPlayer: "F1",
            toPlayer: "D1",
            passStyle: "backhand",
            arrivalZone: "left_point",
        },
    ],
};
//# sourceMappingURL=cornerCycleOutlet.js.map