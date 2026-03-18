/**
 * DrillPlayerEngine — playback engine for a CompiledDrill.
 *
 * Responsibilities:
 *   • Manage playback time (play, pause, seek, loop)
 *   • Drive requestAnimationFrame
 *   • Call renderFrame() on each tick
 *   • Expose renderAt() for scrubbing (single-frame render without starting playback)
 *
 * The engine owns the mutable facing-angle state so that renderFrame() itself
 * remains a pure function of its inputs.
 *
 * Usage:
 *   const engine = new DrillPlayerEngine(canvas, drill, options);
 *   engine.play();
 *   // later...
 *   engine.pause();
 *   engine.seek(2000);
 *   engine.destroy();
 */
import type { CompiledDrill } from "@coachhockeyai/drill-schema";
import type { RendererOptions } from "../index.js";
export declare class DrillPlayerEngine {
    private readonly canvas;
    private readonly ctx;
    private readonly drill;
    private readonly options;
    private currentTimeMs;
    private playing;
    private looping;
    private rafId;
    private lastTimestamp;
    private destroyed;
    /** Mutable facing angle state — updated each frame. */
    private facingState;
    /** Pre-resolved player colors. */
    private colors;
    /** Pre-resolved transform (rebuilt on resize). */
    private transform;
    private resizeObserver;
    constructor(canvas: HTMLCanvasElement, drill: CompiledDrill, options?: RendererOptions);
    /** Start playback from the current time. No-op if already playing. */
    play(): void;
    /** Pause playback at the current time. No-op if already paused. */
    pause(): void;
    /**
     * Seek to an absolute time in milliseconds.
     * Clamps to [0, durationMs]. Resets facing state because the spline is
     * stateless — the correct angle at the seek target is derived fresh.
     */
    seek(ms: number): void;
    /** Enable or disable looping. Takes effect on the next loop boundary. */
    setLoop(loop: boolean): void;
    /**
     * Render a single frame at the given time without affecting playback state.
     * Useful for thumbnail generation, scrubber preview, or test harnesses.
     */
    renderAt(ms: number): void;
    /** Current playback time in milliseconds. */
    get currentTime(): number;
    /** Whether the engine is currently playing. */
    get isPlaying(): boolean;
    /**
     * Release all resources. The engine is unusable after destroy().
     * Call this when unmounting the canvas element.
     */
    destroy(): void;
    private readonly tick;
    private buildTransform;
}
//# sourceMappingURL=DrillPlayerEngine.d.ts.map