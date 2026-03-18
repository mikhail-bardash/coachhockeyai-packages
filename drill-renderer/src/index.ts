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
// Options
// ---------------------------------------------------------------------------

import type { ViewportType, ViewportRect } from "./rink/viewport.js";

/**
 * Configuration for DrillPlayerEngine.
 * All fields are optional — sensible defaults apply.
 */
export interface RendererOptions {
  /** Viewport preset name or custom rectangle. Default: "full". */
  readonly viewport?: ViewportType | ViewportRect;

  /** Draw motion trails behind players. Default: false. */
  readonly showTrails?: boolean;

  /** How many milliseconds of trail to show. Default: 600. */
  readonly trailDurationMs?: number;

  /** Number of sample points along the trail. Default: 20. */
  readonly trailSamples?: number;

  /**
   * Per-player color overrides. Keys are player IDs ("F1", "D1", etc.).
   * Players without an entry get colors from the default palette.
   */
  readonly playerColors?: Readonly<Record<string, string>>;

  /** Canvas background color. Defaults to transparent (clearRect only). */
  readonly backgroundColor?: string;

  /** Whether to loop playback when the drill ends. Default: false. */
  readonly loop?: boolean;
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export { DrillPlayerEngine } from "./player/DrillPlayerEngine.js";
export type { ViewportType, ViewportRect } from "./rink/viewport.js";
export { VIEWPORT_PRESETS, resolveViewport, makeTransform } from "./rink/viewport.js";
export { sampleSpline, getFacingAngle } from "./player/sampleSpline.js";
export { drawRink } from "./rink/drawRink.js";
export { renderFrame, getPlayerPositionAtMs } from "./player/renderFrame.js";
export { resolvePuckState } from "./player/renderPuck.js";
export type { PuckState } from "./player/renderPuck.js";
export { assignPlayerColors } from "./player/renderPlayer.js";
export { buildTrailPoints } from "./player/renderTrail.js";
export { getFrameAtMs } from "./player/drillAnimator.js";
export type { AnimatorFrame } from "./player/drillAnimator.js";
