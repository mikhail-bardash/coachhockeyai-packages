/**
 * Goalie Rebound + Crash
 *
 * F1 shoots from the left dot. G1 (the goalie) stays at the crease and
 * makes the save. F2 times a crash from the slot to the crease to capitalize
 * on the rebound. Covers the shot event and a moving net-front player.
 *
 * Exercises the G player role and tests that a shot endXY targeting the net
 * is compiled correctly.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const goalieRebound = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Goalie Rebound + Crash",
        objective: "Generate rebound opportunities by crashing the net immediately after a shot.",
        skillTags: ["shooting", "rebound", "net-front", "goalie"],
        level: "youth",
        minPlayers: 3,
        maxPlayers: 6,
        iceSurface: "offensive_half",
    },
    players: [
        { id: "F1", role: "LW", startZone: "left_dot", label: "F1" },
        { id: "F2", role: "C", startZone: "slot_mid", label: "F2" },
        { id: "G1", role: "G", startZone: "crease", label: "G1" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
        {
            playerId: "F1",
            startAtMs: 0,
            // F1 sets up and shoots — holds position at the dot
            segments: [{ kind: "hold", at: "left_dot", durationMs: 4000 }],
        },
        {
            playerId: "F2",
            startAtMs: 0,
            segments: [
                // F2 reads the shot and waits briefly before committing
                { kind: "hold", at: "slot_mid", durationMs: 1500 },
                // F2 crashes hard to the crease on the shot
                { kind: "move", from: "slot_mid", to: "crease", pathShape: "straight", durationMs: 1500, movementType: "skate" },
                // F2 holds near the crease fighting for position
                { kind: "hold", at: "crease", durationMs: 1000 },
            ],
        },
        {
            playerId: "G1",
            startAtMs: 0,
            // Goalie holds in the crease throughout
            segments: [{ kind: "hold", at: "crease", durationMs: 4000 }],
        },
    ],
    events: [
        // F1 fires from the left dot
        {
            kind: "shot",
            id: "e1",
            atMs: 2000,
            fromPlayer: "F1",
            target: "net",
            shotType: "wrist",
            releaseZone: "left_dot",
        },
    ],
};
//# sourceMappingURL=goalieRebound.js.map