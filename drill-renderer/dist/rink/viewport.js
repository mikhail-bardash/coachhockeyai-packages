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
// Presets
// ---------------------------------------------------------------------------
const T = 100 / 3; // 33.333...
const TT = (100 * 2) / 3; // 66.666...
export const VIEWPORT_PRESETS = {
    full: { x0: 0, x1: 100, y0: 0, y1: 100 },
    half_left: { x0: 0, x1: 50, y0: 0, y1: 100 },
    half_right: { x0: 50, x1: 100, y0: 0, y1: 100 },
    half_top: { x0: 0, x1: 100, y0: 0, y1: 50 },
    half_bottom: { x0: 0, x1: 100, y0: 50, y1: 100 },
    third_left: { x0: 0, x1: T, y0: 0, y1: 100 },
    third_center: { x0: T, x1: TT, y0: 0, y1: 100 },
    third_right: { x0: TT, x1: 100, y0: 0, y1: 100 },
    quarter_top_left: { x0: 0, x1: 50, y0: 0, y1: 50 },
    quarter_top_right: { x0: 50, x1: 100, y0: 0, y1: 50 },
    quarter_bottom_left: { x0: 0, x1: 50, y0: 50, y1: 100 },
    quarter_bottom_right: { x0: 50, x1: 100, y0: 50, y1: 100 },
    sixth_top_left: { x0: 0, x1: T, y0: 0, y1: 50 },
    sixth_top_right: { x0: TT, x1: 100, y0: 0, y1: 50 },
    sixth_bottom_left: { x0: 0, x1: T, y0: 50, y1: 100 },
    sixth_bottom_right: { x0: TT, x1: 100, y0: 50, y1: 100 },
};
// NHL standard: 200 ft long × 85 ft wide, mapped to 0–100 on both axes.
const RINK_FT_PER_X = 2; // 200 ft / 100 coord units
const RINK_FT_PER_Y = 0.85; //  85 ft / 100 coord units
export function makeTransform(vp, canvasWidth, canvasHeight) {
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
    const offsetX = (canvasWidth - vpW * sx) / 2;
    const offsetY = (canvasHeight - vpH * sy) / 2;
    return {
        rx: (x) => (x - vp.x0) * sx + offsetX,
        ry: (y) => (y - vp.y0) * sy + offsetY,
        sx,
        sy,
    };
}
/** Resolve a ViewportType or a custom ViewportRect to a ViewportRect. */
export function resolveViewport(vp) {
    if (typeof vp === "string")
        return VIEWPORT_PRESETS[vp];
    return vp;
}
//# sourceMappingURL=viewport.js.map