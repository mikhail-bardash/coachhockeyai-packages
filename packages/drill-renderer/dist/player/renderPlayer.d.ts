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
export interface PlayerRenderState {
    readonly playerId: string;
    readonly label: string;
    readonly position: XY;
    /** Facing angle in radians (canvas axes: 0 = right, positive = down) */
    readonly facingAngle: number;
    readonly color: string;
}
export declare function assignPlayerColors(playerIds: readonly string[], overrides?: Readonly<Record<string, string>>): Readonly<Record<string, string>>;
export declare function renderPlayer(ctx: CanvasRenderingContext2D, t: RinkTransform, state: PlayerRenderState): void;
//# sourceMappingURL=renderPlayer.d.ts.map