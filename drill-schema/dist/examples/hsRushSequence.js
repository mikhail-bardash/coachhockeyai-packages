/**
 * HS Rush Sequence (3-on-1)
 *
 * Three attackers push through the neutral zone against a lone defender.
 * F1 carries left wing, F2 carries right wing, F3 trails through center.
 * F1 hits F2 with a cross-ice lead pass entering the zone. F2 carries to
 * the right dot and fires a shot. F3 drives the slot for a rebound.
 * D1 retreats backward from the blue line and plays the shot.
 *
 * The most complex fixture: 4 players, 3 events, moving receivers,
 * s_curve for F3's weaving trail route, and backward skating for D1.
 */
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";
export const hsRushSequence = {
    meta: {
        specVersion: SPEC_VERSION,
        zoneMapVersion: ZONE_MAP_VERSION,
        pathResolverVersion: PATH_RESOLVER_VERSION,
        name: "HS 3-on-1 Rush Sequence",
        objective: "Execute a three-player rush with a lead pass, driving the slot for a rebound.",
        skillTags: ["rush", "3-on-1", "passing", "shooting", "rebound", "transition"],
        level: "hs",
        minPlayers: 4,
        maxPlayers: 4,
        iceSurface: "full_ice",
        descriptionStyleHint: "technical",
    },
    players: [
        { id: "F1", role: "LW", startZone: "neutral_zone_left", label: "F1" },
        { id: "F2", role: "RW", startZone: "neutral_zone_right", label: "F2" },
        { id: "F3", role: "C", startZone: "center_ice", label: "F3" },
        { id: "D1", role: "RD", startZone: "offensive_blue_line_center", label: "D1" },
    ],
    puck: { ownerPlayerId: "F1" },
    timelines: [
        {
            playerId: "F1",
            startAtMs: 0,
            segments: [
                // F1 carries through neutral zone wide left
                {
                    kind: "move",
                    from: "neutral_zone_left",
                    to: "offensive_blue_line_left",
                    pathShape: "diagonal_cut",
                    durationMs: 4000,
                    movementType: "skate",
                },
                // F1 drives inside to the left dot after the pass
                {
                    kind: "move",
                    from: "offensive_blue_line_left",
                    to: "left_dot",
                    pathShape: "wide_arc_right",
                    durationMs: 2500,
                    movementType: "skate",
                },
            ],
        },
        {
            playerId: "F2",
            startAtMs: 0,
            segments: [
                // F2 runs the right wing in parallel, ready to receive
                {
                    kind: "move",
                    from: "neutral_zone_right",
                    to: "offensive_blue_line_right",
                    pathShape: "diagonal_cut",
                    durationMs: 4000,
                    movementType: "skate",
                },
                // F2 cuts to the right dot after receiving the pass
                {
                    kind: "move",
                    from: "offensive_blue_line_right",
                    to: "right_dot",
                    pathShape: "wide_arc_left",
                    durationMs: 2500,
                    movementType: "skate",
                },
            ],
        },
        {
            playerId: "F3",
            // F3 starts at center ice but begins moving 1 second after the rush starts
            startAtMs: 1000,
            segments: [
                // F3 weaves through the neutral zone trailing the play — s_curve exercises
                // the double-inflection path shape used for deceptive movement
                {
                    kind: "move",
                    from: "center_ice",
                    to: "offensive_blue_line_center",
                    pathShape: "s_curve",
                    durationMs: 3500,
                    movementType: "skate",
                },
                // F3 drives to the high slot for a rebound position
                {
                    kind: "move",
                    from: "offensive_blue_line_center",
                    to: "slot_high",
                    pathShape: "straight",
                    durationMs: 1500,
                    movementType: "skate",
                },
            ],
        },
        {
            playerId: "D1",
            startAtMs: 0,
            segments: [
                // D1 retreats backward reading the rush — plays the shot from the blue line
                {
                    kind: "move",
                    from: "offensive_blue_line_center",
                    to: "slot_high",
                    pathShape: "straight",
                    durationMs: 3500,
                    movementType: "skate_backward",
                },
                // D1 continues retreating to protect the crease
                {
                    kind: "move",
                    from: "slot_high",
                    to: "slot_low",
                    pathShape: "straight",
                    durationMs: 2000,
                    movementType: "skate_backward",
                },
            ],
        },
    ],
    events: [
        // F1 leads F2 with a cross-ice pass — F2 is moving into the zone
        {
            kind: "pass",
            id: "e1",
            atMs: 3500,
            fromPlayer: "F1",
            toPlayer: "F2",
            passStyle: "forehand",
        },
        // F2 shoots from the right dot
        {
            kind: "shot",
            id: "e2",
            atMs: 7000,
            fromPlayer: "F2",
            target: "net",
            shotType: "snap",
        },
    ],
};
//# sourceMappingURL=hsRushSequence.js.map