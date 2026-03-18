/**
 * Motion trail rendering.
 *
 * Trails show where a player has been in the recent past by sampling their
 * position at N evenly-spaced time steps going backward from the current time.
 * The trail fades from full color (most recent) to transparent (oldest).
 *
 * Trails are derived entirely from the compiled spline — they are NOT authored
 * path shapes. The visual output adapts automatically to any speed or path.
 */

import type { XY } from "@coachhockeyai/drill-schema";
import type { RinkTransform } from "../rink/viewport.js";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const TRAIL_SAMPLES = 20;
const TRAIL_DURATION_MS = 600;
const TRAIL_WIDTH_RINK = 0.8; // rink units
const TRAIL_ALPHA_MAX = 0.55;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TrailOptions {
  readonly durationMs?: number;
  readonly samples?: number;
  readonly color: string;
}

// ---------------------------------------------------------------------------
// Trail sampler
// ---------------------------------------------------------------------------

/**
 * Build the trail point array for a player: N positions going backward from
 * `atMs`. The caller supplies a `samplePosition` function that returns the
 * player's XY at any time in [0, durationMs].
 *
 * Points are ordered oldest → newest (index 0 = oldest).
 */
export function buildTrailPoints(
  atMs: number,
  drillDurationMs: number,
  samplePosition: (ms: number) => XY,
  options: TrailOptions,
): readonly XY[] {
  const duration = options.durationMs ?? TRAIL_DURATION_MS;
  const n = options.samples ?? TRAIL_SAMPLES;

  const points: XY[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const sampleMs = Math.max(0, Math.min(drillDurationMs, atMs - (i / (n - 1)) * duration));
    points.push(samplePosition(sampleMs));
  }
  return points;
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

export function renderTrail(
  ctx: CanvasRenderingContext2D,
  t: RinkTransform,
  points: readonly XY[],
  color: string,
): void {
  if (points.length < 2) return;

  const lineWidth = TRAIL_WIDTH_RINK * Math.min(t.sx, t.sy);

  // Parse color to use with alpha — color should be a hex or named CSS color
  // We'll use globalAlpha for simplicity.
  ctx.save();
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Draw segments from oldest to newest, increasing alpha
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1]!;
    const p1 = points[i]!;

    const alpha = TRAIL_ALPHA_MAX * (i / (points.length - 1));
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;

    ctx.beginPath();
    ctx.moveTo(t.rx(p0.x), t.ry(p0.y));
    ctx.lineTo(t.rx(p1.x), t.ry(p1.y));
    ctx.stroke();
  }

  ctx.restore();
}
