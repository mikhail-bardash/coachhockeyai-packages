/**
 * @coachhockeyai/drill-renderer — public API
 *
 * Consumes CompiledDrill only. Never imports DrillSpec or authored schema.
 *
 * Minimal public surface:
 *   DrillPlayerEngine  — playback engine (primary entry point)
 *   ViewportType       — named viewport preset union
 *   ViewportRect       — custom viewport rectangle
 *   VIEWPORT_PRESETS   — all preset definitions
 *   RendererOptions    — configuration for the engine
 *   sampleSpline       — exported for testing/external use
 *
 * The renderer is framework-agnostic. It accepts an HTMLCanvasElement directly.
 */
// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------
export { DrillPlayerEngine } from "./player/DrillPlayerEngine.js";
export { VIEWPORT_PRESETS, resolveViewport, makeTransform } from "./rink/viewport.js";
export { sampleSpline, getFacingAngle } from "./player/sampleSpline.js";
export { drawRink } from "./rink/drawRink.js";
export { renderFrame, getPlayerPositionAtMs } from "./player/renderFrame.js";
export { resolvePuckState } from "./player/renderPuck.js";
export { assignPlayerColors } from "./player/renderPlayer.js";
export { buildTrailPoints } from "./player/renderTrail.js";
export { getFrameAtMs } from "./player/drillAnimator.js";
//# sourceMappingURL=index.js.map