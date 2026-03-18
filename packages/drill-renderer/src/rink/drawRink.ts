/**
 * Rink drawing — renders a polished hockey rink onto a Canvas 2D context.
 *
 * All landmark positions are expressed in rink coordinate units (0–100).
 * The RinkTransform handles conversion to canvas pixels, including viewport
 * cropping, so this module is viewport-aware but not viewport-specific.
 */

import type { RinkTransform } from "./viewport.js";

// ---------------------------------------------------------------------------
// Landmark constants — rink coordinate units (0–100)
// ---------------------------------------------------------------------------

// ── Coordinate conversion ──────────────────────────────────────────────────
// 1 x-unit = 2 ft   (rink length 200 ft → 0–100)
// 1 y-unit = 0.85 ft (rink width  85 ft → 0–100)

const CENTER_X      = 100 / 2;                  // center of rink = 50
const BLUE_LINE_DEF = 75 / 2;                   // 25 ft from center (def side) = 37.5
const BLUE_LINE_OFF = 125 / 2;                  // 25 ft from center (off side) = 62.5
const GOAL_LINE_DEF = 11 / 2;                   // 11 ft from def end boards = 5.5
const GOAL_LINE_OFF = (200 - 11) / 2;           // 11 ft from off end boards = 94.5
const MID_Y         = 85 / 2 / 0.85;            // center width = 50

// Faceoff dot positions — derived from NHL spacing
const DOT_Y_TOP    = (42.5 - 22) / 0.85;        // 22 ft from center, toward top board = 24.1
const DOT_Y_BOTTOM = (42.5 + 22) / 0.85;        // 22 ft from center, toward bot board = 75.9
const OZ_DOT_X     = GOAL_LINE_OFF - 20 / 2;    // 20 ft in from off goal line = 84.5
const DZ_DOT_X     = GOAL_LINE_DEF + 20 / 2;    // 20 ft in from def goal line = 15.5
const NZ_DOT_OFF_X = BLUE_LINE_OFF - 5 / 2;     // 5 ft inside off blue line = 60
const NZ_DOT_DEF_X = BLUE_LINE_DEF + 5 / 2;     // 5 ft inside def blue line = 40

// Physical feature sizes
const CIRCLE_R_X_UNITS = 15 / 2;     // 7.5
const CIRCLE_R_Y_UNITS = 15 / 0.85;  // ~17.65

const CENTER_CIRCLE_R_X = CIRCLE_R_X_UNITS;
const CENTER_CIRCLE_R_Y = CIRCLE_R_Y_UNITS;

// Crease: approx 6ft radius / depth feel
const CREASE_X = 3.2;
const CREASE_Y = 7.2;

// Dot radius
const DOT_R_X = 0.48;
const DOT_R_Y = 1.1;

// Net dimensions
const NET_W_Y = 6 / 0.85; // ~7.06
const NET_D_X = 2.4 / 2;

// Rink corner radius
const CORNER_R_X = 28 / 2;      // 14
const CORNER_R_Y = 28 / 0.85;   // ~32.94

// ---------------------------------------------------------------------------
// Colors
// ---------------------------------------------------------------------------

const COLOR_ICE = "#eef3f6";
const COLOR_RED_LINE = "#c60c30";
const COLOR_BLUE_LINE = "#0039a6";
const COLOR_BOARDS = "#000000";
const COLOR_CREASE = "#bfe7f6";
const COLOR_NET = "#555555";
const COLOR_NET_MESH = "#b8b8b8";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): void {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
}

function strokeEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): void {
  ellipse(ctx, cx, cy, rx, ry);
  ctx.stroke();
}

function dot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): void {
  ellipse(ctx, cx, cy, rx, ry);
  ctx.fill();
}

function line(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// ---------------------------------------------------------------------------
// Rink boundary path (rounded rectangle)
// ---------------------------------------------------------------------------

function rinkBoundaryPath(
  ctx: CanvasRenderingContext2D,
  t: RinkTransform,
): void {
  const x0 = t.rx(0);
  const x1 = t.rx(100);
  const y0 = t.ry(0);
  const y1 = t.ry(100);
  const crx = CORNER_R_X * t.sx;
  const cry = CORNER_R_Y * t.sy;

  ctx.beginPath();
  ctx.moveTo(x0 + crx, y0);
  ctx.lineTo(x1 - crx, y0);
  ctx.ellipse(x1 - crx, y0 + cry, crx, cry, 0, -Math.PI / 2, 0);
  ctx.lineTo(x1, y1 - cry);
  ctx.ellipse(x1 - crx, y1 - cry, crx, cry, 0, 0, Math.PI / 2);
  ctx.lineTo(x0 + crx, y1);
  ctx.ellipse(x0 + crx, y1 - cry, crx, cry, 0, Math.PI / 2, Math.PI);
  ctx.lineTo(x0, y0 + cry);
  ctx.ellipse(x0 + crx, y0 + cry, crx, cry, 0, Math.PI, (3 * Math.PI) / 2);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// Faceoff / center circle markings
// ---------------------------------------------------------------------------

function drawCrossCircleMarkings(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lineWidth: number,
  strokeColor: string,
  options?: { outerTicks?: boolean },
): void {
  const outerTicks = options?.outerTicks ?? false;

  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Outer circle
  strokeEllipse(ctx, cx, cy, rx, ry);

  // Optional top / bottom ticks (used only for center circle)
  if (outerTicks) {
    const tickY = ry;
    const tickLen = ry * 0.18;

    line(ctx, cx - rx * 0.08, cy - tickY - tickLen * 0.4, cx - rx * 0.08, cy - tickY + tickLen);
    line(ctx, cx + rx * 0.08, cy - tickY - tickLen * 0.4, cx + rx * 0.08, cy - tickY + tickLen);
    line(ctx, cx - rx * 0.08, cy + tickY - tickLen, cx - rx * 0.08, cy + tickY + tickLen * 0.4);
    line(ctx, cx + rx * 0.08, cy + tickY - tickLen, cx + rx * 0.08, cy + tickY + tickLen * 0.4);
  }

  // Cross-style markings around the dot
  const gapX = rx * 0.12;
  const armX = rx * 0.35;
  const gapY = ry * 0.12;
  const armY = ry * 0.35;

  // horizontal split
  line(ctx, cx - armX, cy - gapY, cx - gapX, cy - gapY);
  line(ctx, cx + gapX, cy - gapY, cx + armX, cy - gapY);
  line(ctx, cx - armX, cy + gapY, cx - gapX, cy + gapY);
  line(ctx, cx + gapX, cy + gapY, cx + armX, cy + gapY);

  // vertical split
  line(ctx, cx - gapX, cy - armY, cx - gapX, cy - gapY);
  line(ctx, cx + gapX, cy - armY, cx + gapX, cy - gapY);
  line(ctx, cx - gapX, cy + gapY, cx - gapX, cy + armY);
  line(ctx, cx + gapX, cy + gapY, cx + gapX, cy + armY);

  ctx.restore();
}

function drawEndZoneFaceoffCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lineWidth: number,
): void {
  drawCrossCircleMarkings(ctx, cx, cy, rx, ry, lineWidth, COLOR_RED_LINE, { outerTicks: false });
}

function drawCenterCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lineWidth: number,
): void {
  drawCrossCircleMarkings(ctx, cx, cy, rx, ry, lineWidth, COLOR_BLUE_LINE, { outerTicks: true });
}

// ---------------------------------------------------------------------------
// Crease
// ---------------------------------------------------------------------------

function drawCrease(
  ctx: CanvasRenderingContext2D,
  t: RinkTransform,
  goalLineX: number,
  direction: -1 | 1,
): void {
  const cx = t.rx(goalLineX);
  const cy = t.ry(MID_Y);
  const crx = CREASE_X * t.sx;
  const cry = CREASE_Y * t.sy;

  ctx.save();

  ctx.beginPath();
  ctx.moveTo(cx, cy - cry);
  ctx.ellipse(cx, cy, crx, cry, 0, -Math.PI / 2, Math.PI / 2, direction > 0);
  ctx.closePath();

  ctx.fillStyle = COLOR_CREASE;
  ctx.fill();

  ctx.strokeStyle = COLOR_RED_LINE;
  ctx.lineWidth = Math.max(1, t.sx * 0.22);
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Net
// ---------------------------------------------------------------------------

function drawNet(
  ctx: CanvasRenderingContext2D,
  t: RinkTransform,
  goalLineX: number,
  direction: -1 | 1,
): void {
  const glx = t.rx(goalLineX);
  const depth = NET_D_X * t.sx * direction;
  const halfW = (NET_W_Y / 2) * t.sy;
  const cy = t.ry(MID_Y);

  const xFront = glx;
  const xBack = glx + depth;
  const yTop = cy - halfW;
  const yBot = cy + halfW;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.rect(Math.min(xFront, xBack), yTop, Math.abs(depth), halfW * 2);
  ctx.fillStyle = "rgba(184,184,184,0.10)";
  ctx.fill();

  ctx.strokeStyle = COLOR_NET;
  ctx.lineWidth = Math.max(1.1, t.sx * 0.22);

  ctx.beginPath();
  ctx.moveTo(xFront, yTop);
  ctx.lineTo(xBack, yTop);
  ctx.lineTo(xBack, yBot);
  ctx.lineTo(xFront, yBot);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(xFront, yTop);
  ctx.lineTo(xFront, yBot);
  ctx.stroke();

  ctx.strokeStyle = COLOR_NET_MESH;
  ctx.lineWidth = Math.max(0.45, t.sx * 0.07);

  const meshCount = 3;
  for (let i = 1; i <= meshCount; i += 1) {
    const yy = yTop + ((halfW * 2) * i) / (meshCount + 1);
    line(ctx, xFront, yy, xBack, yy);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Main draw function
// ---------------------------------------------------------------------------

/**
 * Set the current clip region to the rink boundary (rounded rectangle).
 * Caller must wrap in ctx.save() / ctx.restore() to scope the clip.
 */
export function clipToRink(ctx: CanvasRenderingContext2D, t: RinkTransform): void {
  rinkBoundaryPath(ctx, t);
  ctx.clip();
}

export function drawRink(ctx: CanvasRenderingContext2D, t: RinkTransform): void {
  const x0 = t.rx(0);
  const x1 = t.rx(100);
  const y0 = t.ry(0);
  const y1 = t.ry(100);

  const redThin = Math.max(1, t.sx * 0.22);
  const redStrong = Math.max(1.25, t.sx * 0.4);
  const blueStrong = Math.max(1.25, t.sx * 0.4);
  const boardStroke = Math.max(1.6, t.sx * 0.5);

  const circleRx = CIRCLE_R_X_UNITS * t.sx;
  const circleRy = CIRCLE_R_Y_UNITS * t.sy;
  const centerCircleRx = CENTER_CIRCLE_R_X * t.sx;
  const centerCircleRy = CENTER_CIRCLE_R_Y * t.sy;
  const dotRx = DOT_R_X * t.sx;
  const dotRy = DOT_R_Y * t.sy;

  ctx.save();

  // 1. Clip to rink interior
  rinkBoundaryPath(ctx, t);
  ctx.clip();

  // 2. Ice fill
  ctx.fillStyle = COLOR_ICE;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  // 3. Creases
  drawCrease(ctx, t, GOAL_LINE_OFF, 1);
  drawCrease(ctx, t, GOAL_LINE_DEF, -1);

  // 4. Faceoff circles
  drawEndZoneFaceoffCircle(ctx, t.rx(OZ_DOT_X), t.ry(DOT_Y_TOP),  circleRx, circleRy, redThin);
  drawEndZoneFaceoffCircle(ctx, t.rx(OZ_DOT_X), t.ry(DOT_Y_BOTTOM), circleRx, circleRy, redThin);
  drawEndZoneFaceoffCircle(ctx, t.rx(DZ_DOT_X), t.ry(DOT_Y_TOP),  circleRx, circleRy, redThin);
  drawEndZoneFaceoffCircle(ctx, t.rx(DZ_DOT_X), t.ry(DOT_Y_BOTTOM), circleRx, circleRy, redThin);

  // Center circle — blue
  drawCenterCircle(ctx, t.rx(CENTER_X), t.ry(MID_Y), centerCircleRx, centerCircleRy, redThin);

  // 5. Major lines
  ctx.save();
  ctx.lineCap = "butt";

  ctx.strokeStyle = COLOR_RED_LINE;
  ctx.lineWidth = redStrong;
  line(ctx, t.rx(CENTER_X), y0, t.rx(CENTER_X), y1);

  ctx.strokeStyle = COLOR_BLUE_LINE;
  ctx.lineWidth = blueStrong;
  line(ctx, t.rx(BLUE_LINE_DEF), y0, t.rx(BLUE_LINE_DEF), y1);
  line(ctx, t.rx(BLUE_LINE_OFF), y0, t.rx(BLUE_LINE_OFF), y1);

  ctx.strokeStyle = COLOR_RED_LINE;
  ctx.lineWidth = redThin;
  line(ctx, t.rx(GOAL_LINE_DEF), y0, t.rx(GOAL_LINE_DEF), y1);
  line(ctx, t.rx(GOAL_LINE_OFF), y0, t.rx(GOAL_LINE_OFF), y1);

  ctx.restore();

  // 6. Faceoff dots
  ctx.fillStyle = COLOR_RED_LINE;
  dot(ctx, t.rx(OZ_DOT_X),     t.ry(DOT_Y_TOP),  dotRx, dotRy);
  dot(ctx, t.rx(OZ_DOT_X),     t.ry(DOT_Y_BOTTOM), dotRx, dotRy);
  dot(ctx, t.rx(DZ_DOT_X),     t.ry(DOT_Y_TOP),  dotRx, dotRy);
  dot(ctx, t.rx(DZ_DOT_X),     t.ry(DOT_Y_BOTTOM), dotRx, dotRy);
  dot(ctx, t.rx(NZ_DOT_OFF_X), t.ry(DOT_Y_TOP),  dotRx, dotRy);
  dot(ctx, t.rx(NZ_DOT_OFF_X), t.ry(DOT_Y_BOTTOM), dotRx, dotRy);
  dot(ctx, t.rx(NZ_DOT_DEF_X), t.ry(DOT_Y_TOP),  dotRx, dotRy);
  dot(ctx, t.rx(NZ_DOT_DEF_X), t.ry(DOT_Y_BOTTOM), dotRx, dotRy);

  // Center dot — blue
  ctx.fillStyle = COLOR_BLUE_LINE;
  dot(ctx, t.rx(CENTER_X), t.ry(MID_Y), dotRx, dotRy);

  // 7. Nets
  drawNet(ctx, t, GOAL_LINE_OFF,  1);
  drawNet(ctx, t, GOAL_LINE_DEF, -1);

  ctx.restore();

  // 8. Single-pass board outline
  rinkBoundaryPath(ctx, t);
  ctx.strokeStyle = COLOR_BOARDS;
  ctx.lineWidth = boardStroke;
  ctx.stroke();
}
