/**
 * Viewport system — maps a sub-rectangle of rink coordinate space to the canvas.
 *
 * Rink coordinate convention (same as ZONE_MAP_V1):
 *   x: 0 → 100   defending-end boards → attacking-end boards  (horizontal)
 *   y: 0 → 100   left boards → right boards                   (vertical)
 *
 * A ViewportRect selects which portion of that 0-100 × 0-100 space is visible.
 * The selected rectangle is scaled to fill the entire canvas.
 *
 * All drill coordinates are still authored in full-rink space. The transform
 * is applied only at render time; the compiler is unaffected.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Named viewport presets for common coaching views. */
export type ViewportType =
  | "full"
  | "half_left"
  | "half_right"
  | "half_top"
  | "half_bottom"
  | "third_left"
  | "third_center"
  | "third_right"
  | "quarter_top_left"
  | "quarter_top_right"
  | "quarter_bottom_left"
  | "quarter_bottom_right"
  | "sixth_top_left"
  | "sixth_top_right"
  | "sixth_bottom_left"
  | "sixth_bottom_right";

/**
 * A sub-rectangle of rink space, in rink coordinates (0–100).
 * x0 < x1, y0 < y1.
 */
export interface ViewportRect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

const T = 100 / 3; // 33.333...
const TT = (100 * 2) / 3; // 66.666...

export const VIEWPORT_PRESETS: Readonly<Record<ViewportType, ViewportRect>> = {
  full:                 { x0: 0,  x1: 100, y0: 0,  y1: 100 },

  half_left:            { x0: 0,  x1: 50,  y0: 0,  y1: 100 },
  half_right:           { x0: 50, x1: 100, y0: 0,  y1: 100 },
  half_top:             { x0: 0,  x1: 100, y0: 0,  y1: 50  },
  half_bottom:          { x0: 0,  x1: 100, y0: 50, y1: 100 },

  third_left:           { x0: 0,  x1: T,   y0: 0,  y1: 100 },
  third_center:         { x0: T,  x1: TT,  y0: 0,  y1: 100 },
  third_right:          { x0: TT, x1: 100, y0: 0,  y1: 100 },

  quarter_top_left:     { x0: 0,  x1: 50,  y0: 0,  y1: 50  },
  quarter_top_right:    { x0: 50, x1: 100, y0: 0,  y1: 50  },
  quarter_bottom_left:  { x0: 0,  x1: 50,  y0: 50, y1: 100 },
  quarter_bottom_right: { x0: 50, x1: 100, y0: 50, y1: 100 },

  sixth_top_left:       { x0: 0,  x1: T,   y0: 0,  y1: 50  },
  sixth_top_right:      { x0: TT, x1: 100, y0: 0,  y1: 50  },
  sixth_bottom_left:    { x0: 0,  x1: T,   y0: 50, y1: 100 },
  sixth_bottom_right:   { x0: TT, x1: 100, y0: 50, y1: 100 },
};

// ---------------------------------------------------------------------------
// Transform
// ---------------------------------------------------------------------------

/**
 * A resolved transform from rink coordinates to canvas pixels.
 * Built once per frame (or whenever the canvas size changes).
 */
export interface RinkTransform {
  /** Rink x → canvas pixel x */
  readonly rx: (x: number) => number;
  /** Rink y → canvas pixel y */
  readonly ry: (y: number) => number;
  /** Canvas pixels per rink x-unit */
  readonly sx: number;
  /** Canvas pixels per rink y-unit */
  readonly sy: number;
}

// NHL standard: 200 ft long × 85 ft wide, mapped to 0–100 on both axes.
const RINK_FT_PER_X = 2;    // 200 ft / 100 coord units
const RINK_FT_PER_Y = 0.85; //  85 ft / 100 coord units

export function makeTransform(
  vp: ViewportRect,
  canvasWidth: number,
  canvasHeight: number,
): RinkTransform {
  const vpW = vp.x1 - vp.x0;
  const vpH = vp.y1 - vp.y0;

  // Physical size of this viewport in feet
  const physW = vpW * RINK_FT_PER_X;
  const physH = vpH * RINK_FT_PER_Y;

  // Uniform scale: fit the physical viewport into the canvas (letterbox/pillarbox)
  const scale = Math.min(canvasWidth / physW, canvasHeight / physH); // px / ft

  // Pixels per coord unit (different numerically because x and y units ≠ same ft)
  const sx = scale * RINK_FT_PER_X;
  const sy = scale * RINK_FT_PER_Y;

  // Center the rendered viewport in the canvas
  const offsetX = (canvasWidth  - vpW * sx) / 2;
  const offsetY = (canvasHeight - vpH * sy) / 2;

  return {
    rx: (x) => (x - vp.x0) * sx + offsetX,
    ry: (y) => (y - vp.y0) * sy + offsetY,
    sx,
    sy,
  };
}

/** Resolve a ViewportType or a custom ViewportRect to a ViewportRect. */
export function resolveViewport(vp: ViewportType | ViewportRect): ViewportRect {
  if (typeof vp === "string") return VIEWPORT_PRESETS[vp];
  return vp;
}
