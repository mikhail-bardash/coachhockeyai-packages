/**
 * compileDrillSpec — main compiler entrypoint.
 *
 * Transforms an authored DrillSpec into a renderer-ready CompiledDrill.
 *
 * Pipeline:
 *   1. Semantic validation  — throws on cross-reference errors
 *   2. Resolve player data  — build lookup maps, compile CompiledPlayer[]
 *   3. Compute base duration — max timeline end across all authored timelines
 *   4. Compile puck flights  — resolve spatial positions; passes use two-step receiver timing
 *   5. Final duration        — extend to cover any puck flight that ends later
 *   6. Compile player tracks — authored segments → compiled segments + gap padding
 *   7. Assemble CompiledDrill
 *
 * All internal helpers are private to this module.
 */
import { resolveZoneToXY, COMPILED_DRILL_VERSION, } from "@coachhockeyai/drill-schema";
import { validateSemanticConsistency } from "./validateSemanticConsistency.js";
import { resolvePathShapeToControlPoints } from "./resolvePathShapeToControlPoints.js";
import { compilePuckFlight, assertNoOverlappingFlights, derivePassDurationMs, NET_XY, } from "./puck.js";
// ---------------------------------------------------------------------------
// Internal utilities
// ---------------------------------------------------------------------------
function lerp(a, b, t) {
    return a + (b - a) * t;
}
function euclidean(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
}
// ---------------------------------------------------------------------------
// Player position interpolation
// ---------------------------------------------------------------------------
/**
 * Returns the player's approximate rink position at `atMs` by walking their
 * authored timeline and linearly interpolating within any active move segment.
 *
 * This is used only during puck flight compilation — it is NOT the render-time
 * position query. The renderer samples the compiled Catmull-Rom splines instead.
 *
 * Linear interpolation between zone anchors is a reasonable approximation for
 * determining where a player is when a pass or shot occurs.
 */
function interpolatePlayerXYAtMs(startZoneXY, timeline, atMs) {
    if (!timeline || atMs < timeline.startAtMs)
        return startZoneXY;
    let cursor = timeline.startAtMs;
    let lastXY = startZoneXY;
    for (const seg of timeline.segments) {
        if (!seg)
            continue;
        const segEnd = cursor + seg.durationMs;
        if (atMs <= segEnd) {
            if (seg.kind === "hold") {
                return resolveZoneToXY(seg.at);
            }
            // move segment — linear interpolation
            const frac = seg.durationMs > 0 ? (atMs - cursor) / seg.durationMs : 0;
            const fromXY = resolveZoneToXY(seg.from);
            const toXY = resolveZoneToXY(seg.to);
            return {
                x: lerp(fromXY.x, toXY.x, frac),
                y: lerp(fromXY.y, toXY.y, frac),
            };
        }
        lastXY =
            seg.kind === "hold"
                ? resolveZoneToXY(seg.at)
                : resolveZoneToXY(seg.to);
        cursor = segEnd;
    }
    // atMs is after the timeline ends — return last known position
    return lastXY;
}
// ---------------------------------------------------------------------------
// Player track compilation
// ---------------------------------------------------------------------------
/**
 * Compiles one player's authored timeline into a CompiledPlayerTrack.
 *
 * Gap-filling guarantees (matches CompiledDrill invariants):
 *   - Leading hold inserted at [0, timeline.startAtMs] if startAtMs > 0.
 *   - Trailing hold inserted at [lastSegmentEnd, durationMs] if there is a gap.
 *   - Players with no authored timeline receive a single hold for [0, durationMs].
 *
 * After compilation:
 *   segments[0].startAtMs === 0
 *   segments[last].endAtMs === durationMs
 *   segments[i].endAtMs === segments[i+1].startAtMs  (no gaps)
 */
function compilePlayerTrack(playerId, startZoneXY, timeline, durationMs) {
    const segments = [];
    // Players with no authored timeline hold at their start zone for the full drill.
    if (!timeline) {
        segments.push({
            kind: "hold",
            playerId,
            startAtMs: 0,
            endAtMs: durationMs,
            at: startZoneXY,
        });
        return { playerId, segments };
    }
    let cursor = 0;
    let lastXY = startZoneXY;
    // Leading hold: from t=0 to timeline.startAtMs
    if (timeline.startAtMs > 0) {
        segments.push({
            kind: "hold",
            playerId,
            startAtMs: 0,
            endAtMs: timeline.startAtMs,
            at: startZoneXY,
        });
        cursor = timeline.startAtMs;
    }
    // Authored segments
    for (const seg of timeline.segments) {
        if (!seg)
            continue;
        const startAtMs = cursor;
        const endAtMs = cursor + seg.durationMs;
        if (seg.kind === "hold") {
            const at = resolveZoneToXY(seg.at);
            segments.push({ kind: "hold", playerId, startAtMs, endAtMs, at });
            lastXY = at;
        }
        else {
            const from = resolveZoneToXY(seg.from);
            const to = resolveZoneToXY(seg.to);
            const controlPoints = resolvePathShapeToControlPoints(from, to, seg.pathShape);
            const moveSegment = {
                kind: "move",
                playerId,
                startAtMs,
                endAtMs,
                movementType: seg.movementType,
                controlPoints,
            };
            segments.push(moveSegment);
            lastXY = to;
        }
        cursor = endAtMs;
    }
    // Trailing hold: from last segment end to durationMs
    if (cursor < durationMs) {
        segments.push({
            kind: "hold",
            playerId,
            startAtMs: cursor,
            endAtMs: durationMs,
            at: lastXY,
        });
    }
    return { playerId, segments };
}
// ---------------------------------------------------------------------------
// Main compiler
// ---------------------------------------------------------------------------
/**
 * Compiles an authored DrillSpec into a renderer-ready CompiledDrill.
 *
 * Throws a descriptive Error if:
 *   - Semantic validation finds cross-reference errors (unknown player IDs, etc.)
 *   - Puck flights overlap in time (two events fire at the same timestamp)
 */
export function compileDrillSpec(drill) {
    // --- 1. Semantic validation ---
    const errors = validateSemanticConsistency(drill);
    if (errors.length > 0) {
        throw new Error(`[drill-compiler] DrillSpec "${drill.meta.name}" failed semantic validation ` +
            `(${errors.length} error${errors.length === 1 ? "" : "s"}):\n` +
            errors.map((e, i) => `  ${i + 1}. ${e}`).join("\n"));
    }
    // --- 2. Build lookup maps ---
    const playerById = new Map(drill.players.map((p) => [p.id, p]));
    const timelineByPlayerId = new Map(drill.timelines.map((tl) => [tl.playerId, tl]));
    // --- 3. Compiled player list (preserves authored order) ---
    const compiledPlayers = drill.players.map((p) => ({
        playerId: p.id,
        label: p.label ?? p.id,
        startXY: resolveZoneToXY(p.startZone),
    }));
    // --- 4. Helper: player XY at a given timestamp (for puck flight resolution) ---
    function getPlayerXYAtMs(playerId, atMs) {
        const player = playerById.get(playerId);
        if (!player) {
            // Should not happen after semantic validation — guard for type safety
            throw new Error(`[drill-compiler] Internal error: player "${playerId}" not found during compilation`);
        }
        const timeline = timelineByPlayerId.get(playerId);
        return interpolatePlayerXYAtMs(resolveZoneToXY(player.startZone), timeline, atMs);
    }
    // --- 5. Compute base duration from authored timelines ---
    let rawDurationMs = 0;
    for (const tl of drill.timelines) {
        const totalSegmentMs = tl.segments.reduce((sum, s) => sum + s.durationMs, 0);
        const timelineEnd = tl.startAtMs + totalSegmentMs;
        if (timelineEnd > rawDurationMs)
            rawDurationMs = timelineEnd;
    }
    // --- 6. Compile puck flights ---
    const rawFlights = drill.events.map((event) => {
        const fromXY = getPlayerXYAtMs(event.fromPlayer, event.atMs);
        let toXY;
        if (event.kind === "pass") {
            if (event.arrivalZone) {
                // Authored zone takes precedence — no timing estimation needed.
                toXY = resolveZoneToXY(event.arrivalZone);
            }
            else {
                // Two-step timing: target the receiver's position at estimated arrival
                // time, not at the moment the pass is thrown. This is still an
                // approximation (one iteration), but is accurate for typical skating
                // speeds and eliminates the "puck chases where receiver was" error.
                //
                // Step 1: estimate flight duration using the receiver's current position.
                // Step 2: look up receiver position at that estimated arrival time.
                const estimatedDurationMs = event.durationMs ??
                    derivePassDurationMs(euclidean(fromXY, getPlayerXYAtMs(event.toPlayer, event.atMs)));
                toXY = getPlayerXYAtMs(event.toPlayer, event.atMs + estimatedDurationMs);
            }
        }
        else {
            // shot — puck travels to the net or to the release zone if authored.
            toXY = event.releaseZone ? resolveZoneToXY(event.releaseZone) : NET_XY;
        }
        return compilePuckFlight(event, fromXY, toXY);
    });
    const sortedFlights = [...rawFlights].sort((a, b) => a.startAtMs - b.startAtMs);
    assertNoOverlappingFlights(sortedFlights);
    // --- 7. Final duration: extend to cover any puck flight that ends later ---
    let durationMs = rawDurationMs;
    for (const flight of sortedFlights) {
        if (flight.endAtMs > durationMs)
            durationMs = flight.endAtMs;
    }
    // --- 8. Compile player tracks (gap padding uses final durationMs) ---
    const tracks = drill.players.map((p) => compilePlayerTrack(p.id, resolveZoneToXY(p.startZone), timelineByPlayerId.get(p.id), durationMs));
    // --- 9. Assemble ---
    return {
        compiledVersion: COMPILED_DRILL_VERSION,
        sourceSpecVersion: drill.meta.specVersion,
        sourceZoneMapVersion: drill.meta.zoneMapVersion,
        sourcePathResolverVersion: drill.meta.pathResolverVersion,
        durationMs,
        players: compiledPlayers,
        tracks,
        puckStartOwner: drill.puck.ownerPlayerId,
        puckFlights: sortedFlights,
    };
}
//# sourceMappingURL=compileDrillSpec.js.map