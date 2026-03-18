/**
 * Semantic consistency validation for DrillSpec.
 *
 * Runs AFTER Zod schema validation. Zod ensures structural correctness and
 * closed-enum membership. This function checks cross-reference integrity and
 * authored logic that Zod cannot express.
 *
 * Returns an array of human-readable error strings.
 * Returns an empty array if the drill is consistent.
 * Does NOT throw.
 */
export function validateSemanticConsistency(drill) {
    const errors = [];
    // ---------------------------------------------------------------------------
    // Player integrity
    // ---------------------------------------------------------------------------
    const playerIds = new Set();
    for (const player of drill.players) {
        if (playerIds.has(player.id)) {
            errors.push(`Duplicate player ID: "${player.id}"`);
        }
        playerIds.add(player.id);
    }
    // ---------------------------------------------------------------------------
    // Meta sanity
    // ---------------------------------------------------------------------------
    if (drill.meta.minPlayers > drill.meta.maxPlayers) {
        errors.push(`meta.minPlayers (${drill.meta.minPlayers}) must be <= meta.maxPlayers (${drill.meta.maxPlayers})`);
    }
    // ---------------------------------------------------------------------------
    // Puck ownership
    // ---------------------------------------------------------------------------
    if (!playerIds.has(drill.puck.ownerPlayerId)) {
        errors.push(`puck.ownerPlayerId "${drill.puck.ownerPlayerId}" does not match any player ID`);
    }
    // ---------------------------------------------------------------------------
    // Timeline integrity
    // ---------------------------------------------------------------------------
    const timelinePlayerIds = new Set();
    for (const timeline of drill.timelines) {
        if (!playerIds.has(timeline.playerId)) {
            errors.push(`Timeline references unknown player ID: "${timeline.playerId}"`);
        }
        if (timelinePlayerIds.has(timeline.playerId)) {
            errors.push(`Duplicate timeline for player ID: "${timeline.playerId}" — each player may have at most one timeline`);
        }
        timelinePlayerIds.add(timeline.playerId);
        // Validate that consecutive move segments connect zones
        // (from_n.to should equal from_n+1.from for adjacent moves — not enforced but warned)
        let prevToZone = null;
        for (let i = 0; i < timeline.segments.length; i++) {
            const seg = timeline.segments[i];
            if (!seg)
                continue;
            if (seg.kind === "move") {
                if (prevToZone !== null && prevToZone !== seg.from) {
                    errors.push(`Timeline for player "${timeline.playerId}", segment ${i}: ` +
                        `move.from ("${seg.from}") does not match previous segment's destination ("${prevToZone}"). ` +
                        `Insert a hold segment at "${prevToZone}" if the player pauses between moves.`);
                }
                prevToZone = seg.to;
            }
            else {
                // hold segment — if coming from a move, validate zone match
                if (prevToZone !== null && prevToZone !== seg.at) {
                    errors.push(`Timeline for player "${timeline.playerId}", segment ${i}: ` +
                        `hold.at ("${seg.at}") does not match previous move's destination ("${prevToZone}").`);
                }
                prevToZone = seg.at;
            }
        }
    }
    // ---------------------------------------------------------------------------
    // Event integrity
    // ---------------------------------------------------------------------------
    const eventIds = new Set();
    for (const event of drill.events) {
        if (eventIds.has(event.id)) {
            errors.push(`Duplicate event ID: "${event.id}"`);
        }
        eventIds.add(event.id);
        if (!playerIds.has(event.fromPlayer)) {
            errors.push(`Event "${event.id}" references unknown fromPlayer: "${event.fromPlayer}"`);
        }
        if (event.kind === "pass") {
            if (!playerIds.has(event.toPlayer)) {
                errors.push(`Pass event "${event.id}" references unknown toPlayer: "${event.toPlayer}"`);
            }
            if (event.fromPlayer === event.toPlayer) {
                errors.push(`Pass event "${event.id}" has fromPlayer === toPlayer ("${event.fromPlayer}") — a player cannot pass to themselves`);
            }
        }
    }
    return errors;
}
//# sourceMappingURL=validateSemanticConsistency.js.map