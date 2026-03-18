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
/** Named viewport presets for common coaching views. */
export type ViewportType = "full" | "half_left" | "half_right" | "half_top" | "half_bottom" | "third_left" | "third_center" | "third_right" | "quarter_top_left" | "quarter_top_right" | "quarter_bottom_left" | "quarter_bottom_right" | "sixth_top_left" | "sixth_top_right" | "sixth_bottom_left" | "sixth_bottom_right";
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
export declare const VIEWPORT_PRESETS: Readonly<Record<ViewportType, ViewportRect>>;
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
export declare function makeTransform(vp: ViewportRect, canvasWidth: number, canvasHeight: number): RinkTransform;
/** Resolve a ViewportType or a custom ViewportRect to a ViewportRect. */
export declare function resolveViewport(vp: ViewportType | ViewportRect): ViewportRect;
//# sourceMappingURL=viewport.d.ts.map