/**
 * Rink drawing — renders a polished hockey rink onto a Canvas 2D context.
 *
 * All landmark positions are expressed in rink coordinate units (0–100).
 * The RinkTransform handles conversion to canvas pixels, including viewport
 * cropping, so this module is viewport-aware but not viewport-specific.
 */
import type { RinkTransform } from "./viewport.js";
/**
 * Set the current clip region to the rink boundary (rounded rectangle).
 * Caller must wrap in ctx.save() / ctx.restore() to scope the clip.
 */
export declare function clipToRink(ctx: CanvasRenderingContext2D, t: RinkTransform): void;
export declare function drawRink(ctx: CanvasRenderingContext2D, t: RinkTransform): void;
//# sourceMappingURL=drawRink.d.ts.map