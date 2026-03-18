/**
 * Puck rendering and state resolution.
 *
 * Puck state at any given time is derived from CompiledDrill.puckFlights:
 *
 *   • If current time falls within a flight window [startAtMs, endAtMs]:
 *     the puck is in flight — linearly interpolated between startXY and endXY.
 *
 *   • Otherwise the puck is attached to its current owner.
 *     Ownership starts at puckStartOwner and transfers to flight.toPlayer at
 *     each flight's endAtMs. Shots have no toPlayer — puck stays at endXY
 *     (net) after a shot until another event resets it.
 *
 * This module is stateless — call resolvePuckState() each frame.
 */
import type { CompiledDrill, XY } from "@coachhockeyai/drill-schema";
import type { RinkTransform } from "../rink/viewport.js";
export interface PuckState {
    readonly position: XY;
    readonly inFlight: boolean;
}
/**
 * Resolve the puck's position at `atMs` from the compiled drill.
 * `playerPositions` maps playerId → current XY (caller supplies from track sampling).
 */
export declare function resolvePuckState(drill: CompiledDrill, atMs: number, playerPositions: ReadonlyMap<string, XY>): PuckState;
export declare function renderPuck(ctx: CanvasRenderingContext2D, t: RinkTransform, state: PuckState): void;
//# sourceMappingURL=renderPuck.d.ts.map