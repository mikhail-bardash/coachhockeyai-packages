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
import { drawRink, clipToRink } from "../rink/drawRink.js";
import { sampleSpline, getFacingAngle } from "./sampleSpline.js";
import { renderPlayer, type PlayerRenderState } from "./renderPlayer.js";
import { resolvePuckState, renderPuck } from "./renderPuck.js";
import { buildTrailPoints, renderTrail } from "./renderTrail.js";
import type { RendererOptions } from "../index.js";

// ---------------------------------------------------------------------------
// Facing angle state (maintained across frames by the engine)
// ---------------------------------------------------------------------------

export type FacingState = Map<string, number>;

export function makeFacingState(): FacingState {
  return new Map();
}

// ---------------------------------------------------------------------------
// Player position at time
// ---------------------------------------------------------------------------

/**
 * Binary-search the segment array to find the active segment at `atMs`.
 * Compiler guarantees: no gaps, no overlaps, segments[0].startAtMs === 0.
 */
function findActiveSegment(
  segments: readonly (CompiledMoveSegment | CompiledHoldSegment)[],
  atMs: number,
): CompiledMoveSegment | CompiledHoldSegment {
  let lo = 0;
  let hi = segments.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const seg = segments[mid]!;
    if (seg.endAtMs <= atMs) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return segments[lo]!;
}

/**
 * Resolve a player's XY position at `atMs`.
 * Used by trail sampling and puck ownership.
 */
export function getPlayerPositionAtMs(
  segments: readonly (CompiledMoveSegment | CompiledHoldSegment)[],
  atMs: number,
): XY {
  const seg = findActiveSegment(segments, atMs);
  if (seg.kind === "hold") return seg.at;

  const duration = seg.endAtMs - seg.startAtMs;
  const t = duration > 0 ? (atMs - seg.startAtMs) / duration : 0;
  return sampleSpline(seg.controlPoints, t).position;
}

// ---------------------------------------------------------------------------
// Per-player frame state
// ---------------------------------------------------------------------------

function resolvePlayerState(
  drill: CompiledDrill,
  atMs: number,
  facingState: FacingState,
  colors: Readonly<Record<string, string>>,
): PlayerRenderState[] {
  return drill.tracks.map((track) => {
    const player = drill.players.find((p) => p.playerId === track.playerId);
    const label = player?.label ?? track.playerId;
    const color = colors[track.playerId] ?? "#888888";

    const seg = findActiveSegment(track.segments, atMs);

    let position: XY;
    let facingAngle: number;
    const fallback = facingState.get(track.playerId) ?? 0;

    if (seg.kind === "hold") {
      position = seg.at;
      facingAngle = fallback; // maintain last known facing during holds
    } else {
      const duration = seg.endAtMs - seg.startAtMs;
      const t = duration > 0 ? (atMs - seg.startAtMs) / duration : 0;
      const sample = sampleSpline(seg.controlPoints, t);
      position = sample.position;
      facingAngle = getFacingAngle(seg.controlPoints, t, seg.movementType, fallback);
    }

    // Persist facing angle for next frame
    facingState.set(track.playerId, facingAngle);

    return { playerId: track.playerId, label, position, facingAngle, color };
  });
}

// ---------------------------------------------------------------------------
// Main renderFrame
// ---------------------------------------------------------------------------

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  t: RinkTransform,
  drill: CompiledDrill,
  atMs: number,
  options: RendererOptions,
  facingState: FacingState,
): void {
  // 1. Clear
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  if (options.backgroundColor !== undefined && options.backgroundColor !== "") {
    ctx.fillStyle = options.backgroundColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  // 2. Rink
  drawRink(ctx, t);

  // 3. Build player states
  const colors = options.playerColors ?? {};
  const playerStates = resolvePlayerState(drill, atMs, facingState, colors);

  // Build position map for puck resolver and trail sampler
  const positionMap = new Map<string, XY>();
  for (const state of playerStates) {
    positionMap.set(state.playerId, state.position);
  }

  // 4–6. Trails, players, puck — all clipped to the rink boundary
  ctx.save();
  clipToRink(ctx, t);

  if (options.showTrails === true) {
    for (const track of drill.tracks) {
      const color = colors[track.playerId] ?? "#888888";
      const trailPoints = buildTrailPoints(
        atMs,
        drill.durationMs,
        (ms) => getPlayerPositionAtMs(track.segments, ms),
        {
          color,
          durationMs: options.trailDurationMs,
          samples: options.trailSamples,
        },
      );
      renderTrail(ctx, t, trailPoints, color);
    }
  }

  for (const state of playerStates) {
    renderPlayer(ctx, t, state);
  }

  const puckState = resolvePuckState(drill, atMs, positionMap);
  renderPuck(ctx, t, puckState);

  ctx.restore();
}
