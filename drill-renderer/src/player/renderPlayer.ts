/**
 * Player token rendering.
 *
 * Each player is drawn as:
 *   • A filled circle (body)
 *   • A short line from the center in the facing direction (orientation indicator)
 *   • A text label centered on the circle
 *
 * All sizes are computed relative to the canvas scale so that tokens remain
 * legible across different canvas sizes and viewport crops.
 */

import type { XY } from "@coachhockeyai/drill-schema";
import type { RinkTransform } from "../rink/viewport.js";

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const DEFAULT_PLAYER_COLORS = [
  "#dc2626", // red
  "#2563eb", // blue
  "#16a34a", // green
  "#d97706", // amber
  "#7c3aed", // purple
  "#0891b2", // cyan
];

const TOKEN_RADIUS_RINK = 2.2;    // rink units
const INDICATOR_LENGTH_RINK = 3.5; // rink units
const INDICATOR_WIDTH = 2;         // px (fixed)
const LABEL_FONT_SIZE_RINK = 1.8;  // rink units (approximate)

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PlayerRenderState {
  readonly playerId: string;
  readonly label: string;
  readonly position: XY;
  /** Facing angle in radians (canvas axes: 0 = right, positive = down) */
  readonly facingAngle: number;
  readonly color: string;
}

// ---------------------------------------------------------------------------
// Color assignment
// ---------------------------------------------------------------------------

export function assignPlayerColors(
  playerIds: readonly string[],
  overrides: Readonly<Record<string, string>> = {},
): Readonly<Record<string, string>> {
  const result: Record<string, string> = {};
  let colorIndex = 0;
  for (const id of playerIds) {
    result[id] = overrides[id] ?? DEFAULT_PLAYER_COLORS[colorIndex % DEFAULT_PLAYER_COLORS.length] ?? "#888888";
    colorIndex++;
  }
  return result;
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

export function renderPlayer(
  ctx: CanvasRenderingContext2D,
  t: RinkTransform,
  state: PlayerRenderState,
): void {
  const cx = t.rx(state.position.x);
  const cy = t.ry(state.position.y);
  const r = TOKEN_RADIUS_RINK * Math.min(t.sx, t.sy);
  const indicatorLen = INDICATOR_LENGTH_RINK * Math.min(t.sx, t.sy);
  const fontSize = Math.max(9, LABEL_FONT_SIZE_RINK * Math.min(t.sx, t.sy));

  // Body
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = state.color;
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(1, r * 0.15);
  ctx.stroke();

  // Facing indicator
  const ix = cx + Math.cos(state.facingAngle) * (r + indicatorLen);
  const iy = cy + Math.sin(state.facingAngle) * (r + indicatorLen);
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(state.facingAngle) * r, cy + Math.sin(state.facingAngle) * r);
  ctx.lineTo(ix, iy);
  ctx.strokeStyle = state.color;
  ctx.lineWidth = INDICATOR_WIDTH;
  ctx.stroke();

  // Label
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(state.label, cx, cy);
}
