/**
 * Simple Passing Warmup
 *
 * Two players line up at opposite sides of the blue line and pass back and forth.
 * Classic repetition drill for all levels. Can run multiple pairs simultaneously.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const simplePassingWarmup = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Simple Passing Warmup",
        objective: "Build crisp pass-and-receive habits with a partner across the rink.",
        skillTags: ["passing", "receiving", "warmup"],
        level: "youth",
        minPlayers: 2,
        maxPlayers: 12,
        iceSurface: "full_ice",
    },
    players: [
        { id: "P1", role: "F", startZone: "defensive_blue_line_left", label: "P1" },
        { id: "P2", role: "F", startZone: "defensive_blue_line_right", label: "P2" },
    ],
    puck: { ownerPlayerId: "P1" },
    timelines: [
        {
            playerId: "P1",
            startAtMs: 0,
            segments: [{ kind: "hold", at: "defensive_blue_line_left", durationMs: 6000 }],
        },
        {
            playerId: "P2",
            startAtMs: 0,
            segments: [{ kind: "hold", at: "defensive_blue_line_right", durationMs: 6000 }],
        },
    ],
    events: [
        { kind: "pass", id: "e1", atMs: 1000, fromPlayer: "P1", toPlayer: "P2", passStyle: "forehand" },
        { kind: "pass", id: "e2", atMs: 3500, fromPlayer: "P2", toPlayer: "P1", passStyle: "forehand" },
    ],
};
//# sourceMappingURL=simplePassingWarmup.js.map