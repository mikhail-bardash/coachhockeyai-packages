/**
 * Give and Go
 *
 * F1 drives from the left circle toward the net, hitting D1 with a quick pass
 * before entering the slot. D1 holds at the point and fires a return pass
 * into the slot. F1 receives in stride and shoots.
 *
 * Classic give-and-go to create a shooting lane. Tests moving-receiver timing
 * for the return pass.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const giveAndGo = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "Give and Go",
        objective: "Create a slot chance by using a D-man as a give-and-go wall.",
        skillTags: ["give-and-go", "passing", "shooting", "timing"],
        level: "hs",
        minPlayers: 2,
        maxPlayers: 4,
        iceSurface: "offensive_half",
    },
    players: [
        { id: "F1", role: "LW", startZone: "left_circle_top", label: "F1" },
        { id: "D1", role: "LD", startZone: "left_point", label: "D1" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 cuts from the circle top toward the dot, giving off the puck on the way
                { kind: "move", from: "left_circle_top", to: "left_dot", pathShape: "wide_arc_right", durationMs: 2000, movementType: "skate" },
                // After the give, F1 drives through the high slot
                { kind: "move", from: "left_dot", to: "slot_high", pathShape: "tight_curl_left", durationMs: 2000, movementType: "skate" },
                // Final drive to shoot position
                { kind: "move", from: "slot_high", to: "slot_mid", pathShape: "straight", durationMs: 1000, movementType: "skate" },
            ],
        },
        {
            playerId: "D1",
            startAtMs: 0,
            // D1 holds at the point throughout — quick one-touch return
            segments: [{ kind: "hold", at: "left_point", durationMs: 6000 }],
        },
    ],
    events: [
        // F1 passes while moving toward the dot
        { kind: "pass", id: "e1", atMs: 1000, fromPlayer: "F1", toPlayer: "D1", passStyle: "forehand" },
        // D1 fires a return pass to F1 who is driving into the slot
        { kind: "pass", id: "e2", atMs: 4000, fromPlayer: "D1", toPlayer: "F1", passStyle: "forehand" },
        // F1 shoots from the slot on the receive
        { kind: "shot", id: "e3", atMs: 5500, fromPlayer: "F1", target: "net", shotType: "wrist" },
    ],
};
//# sourceMappingURL=giveAndGo.js.map