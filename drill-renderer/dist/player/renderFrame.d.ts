/**
 * Frame compositor.
 *
 * renderFrame() is the only function the engine calls each tick.
 * It is a pure function of (CompiledDrill, atMs, options) — no mutable state.
 * The engine maintains the facing-angle carry-forward state and passes it in.
 *
 * Layer order:
 *   1. Clear canvas
 *   2. Draw rink
 *   3. Draw trails (optional)
 *   4. Draw players
 *   5. Draw puck
 */
import type { CompiledDrill, CompiledMoveSegment, CompiledHoldSegment, XY } from "@coachhockeyai/drill-schema";
import type { RinkTransform } from "../rink/viewport.js";
import type { RendererOptions } from "../index.js";
export type FacingState = Map<string, number>;
export declare function makeFacingState(): FacingState;
/**
 * Resolve a player's XY position at `atMs`.
 * Used by trail sampling and puck ownership.
 */
export declare function getPlayerPositionAtMs(segments: readonly (CompiledMoveSegment | CompiledHoldSegment)[], atMs: number): XY;
export declare function renderFrame(ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number, t: RinkTransform, drill: CompiledDrill, atMs: number, options: RendererOptions, facingState: FacingState): void;
//# sourceMappingURL=renderFrame.d.ts.map