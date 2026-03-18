/**
 * Backcheck Recovery
 *
 * Two forwards transition from an offensive rush attempt back through the
 * neutral zone to their defensive assignments. They begin by skating backward
 * (transitioning off an attack), then turn and sprint to their defensive blue
 * line positions. D1 waits and calls them in.
 *
 * Tests skate_backward movement type and full-ice zone coverage.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const backcheckRecovery = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Backcheck Recovery",
        objective: "Transition quickly from attack to defense, skating backward through the neutral zone before turning.",
        skillTags: ["backcheck", "transition", "defensive-responsibility", "skating"],
        level: "hs",
        minPlayers: 3,
        maxPlayers: 6,
        iceSurface: "full_ice",
    },
    players: [
        { id: "F1", role: "LW", startZone: "offensive_blue_line_left", label: "F1" },
        { id: "F2", role: "RW", startZone: "offensive_blue_line_right", label: "F2" },
        { id: "D1", role: "LD", startZone: "defensive_blue_line_center", label: "D1" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 opens up and skates backward through the neutral zone
                {
                    kind: "move",
                    from: "offensive_blue_line_left",
                    to: "neutral_zone_left",
                    pathShape: "straight",
                    durationMs: 3000,
                    movementType: "skate_backward",
                },
                // F1 turns and sprints to their defensive assignment
                {
                    kind: "move",
                    from: "neutral_zone_left",
                    to: "defensive_blue_line_left",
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
                // F2 mirrors F1 on the right side
                {
                    kind: "move",
                    from: "offensive_blue_line_right",
                    to: "neutral_zone_right",
                    pathShape: "straight",
                    durationMs: 3000,
                    movementType: "skate_backward",
                },
                {
                    kind: "move",
                    from: "neutral_zone_right",
                    to: "defensive_blue_line_right",
                    pathShape: "straight",
                    durationMs: 2500,
                    movementType: "skate",
                },
            ],
        },
        {
            playerId: "D1",
            startAtMs: 0,
            // D1 holds position and waits for the forwards to recover
            segments: [{ kind: "hold", at: "defensive_blue_line_center", durationMs: 6000 }],
        },
    ],
    events: [], // Pure skating drill — no puck events
};
//# sourceMappingURL=backcheckRecovery.js.map