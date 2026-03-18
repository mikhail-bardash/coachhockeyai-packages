/**
 * Point Shot + Net Drive
 *
 * D1 holds at the left point and fires a shot. F1 times a hard drive from
 * the left hash to the crease to tip or rebound. F2 screens from the slot.
 *
 * Common power-play structure. Tests the shot event and simultaneous movement.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const pointShotNetDrive = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Point Shot + Net Drive",
        objective: "Time a net drive with a point shot to generate a tip or rebound opportunity.",
        skillTags: ["point-shot", "net-drive", "screening", "power-play"],
        level: "college",
        minPlayers: 3,
        maxPlayers: 6,
        iceSurface: "offensive_half",
    },
    players: [
        { id: "D1", role: "LD", startZone: "left_point", label: "D1" },
        { id: "F1", role: "C", startZone: "left_hash", label: "F1" },
        { id: "F2", role: "RW", startZone: "slot_high", label: "F2" },
    ],
    puck: { ownerPlayerId: "D1" },
    timelines: [
        {
            playerId: "D1",
            startAtMs: 0,
            // D1 winds up and holds position — shooter waits for traffic
            segments: [{ kind: "hold", at: "left_point", durationMs: 4000 }],
        },
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 holds briefly to time the drive with D1's shot preparation
                { kind: "hold", at: "left_hash", durationMs: 1000 },
                // F1 drives diagonally from the hash to the crease just before the shot
                { kind: "move", from: "left_hash", to: "crease", pathShape: "diagonal_cut", durationMs: 2000, movementType: "skate" },
            ],
        },
        {
            playerId: "F2",
            startAtMs: 0,
            segments: [
                // F2 moves from high slot to mid-slot to set a better screen
                { kind: "move", from: "slot_high", to: "slot_mid", pathShape: "straight", durationMs: 1500, movementType: "skate" },
                // F2 holds the screen position
                { kind: "hold", at: "slot_mid", durationMs: 2500 },
            ],
        },
    ],
    events: [
        // D1 fires from the point as F1 is mid-drive to the net
        {
            kind: "shot",
            id: "e1",
            atMs: 3000,
            fromPlayer: "D1",
            target: "net",
            shotType: "slap",
            releaseZone: "left_point",
        },
    ],
};
//# sourceMappingURL=pointShotNetDrive.js.map