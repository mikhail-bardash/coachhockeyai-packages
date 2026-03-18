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
import { resolveViewport, makeTransform, } from "../rink/viewport.js";
import { renderFrame, makeFacingState } from "./renderFrame.js";
import { assignPlayerColors } from "./renderPlayer.js";
// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------
export class DrillPlayerEngine {
    constructor(canvas, drill, options = {}) {
        this.currentTimeMs = 0;
        this.playing = false;
        this.rafId = null;
        this.lastTimestamp = null;
        this.destroyed = false;
        /** Mutable facing angle state — updated each frame. */
        this.facingState = makeFacingState();
        this.resizeObserver = null;
        // ---------------------------------------------------------------------------
        // Private
        // ---------------------------------------------------------------------------
        this.tick = (timestamp) => {
            if (!this.playing || this.destroyed)
                return;
            if (this.lastTimestamp !== null) {
                const elapsed = timestamp - this.lastTimestamp;
                this.currentTimeMs += elapsed;
            }
            this.lastTimestamp = timestamp;
            if (this.currentTimeMs >= this.drill.durationMs) {
                if (this.looping) {
                    this.currentTimeMs = this.currentTimeMs % this.drill.durationMs;
                    this.facingState = makeFacingState();
                }
                else {
                    this.currentTimeMs = this.drill.durationMs;
                    this.playing = false;
                    this.rafId = null;
                    this.renderAt(this.currentTimeMs);
                    return;
                }
            }
            this.renderAt(this.currentTimeMs);
            this.rafId = requestAnimationFrame(this.tick);
        };
        const ctx = canvas.getContext("2d");
        if (ctx === null)
            throw new Error("[drill-renderer] Could not get 2D context from canvas.");
        this.canvas = canvas;
        this.ctx = ctx;
        this.drill = drill;
        this.looping = options.loop ?? false;
        this.options = options;
        // Resolve colors once — stable for the life of this engine instance
        this.colors = assignPlayerColors(drill.players.map((p) => p.playerId), options.playerColors);
        this.options = { ...options, playerColors: this.colors };
        this.transform = this.buildTransform();
        // Auto-rebuild transform on canvas resize
        if (typeof ResizeObserver !== "undefined") {
            this.resizeObserver = new ResizeObserver(() => {
                this.transform = this.buildTransform();
                if (!this.playing)
                    this.renderAt(this.currentTimeMs);
            });
            this.resizeObserver.observe(canvas);
        }
        // Render initial frame
        this.renderAt(0);
    }
    // ---------------------------------------------------------------------------
    // Public API
    // ---------------------------------------------------------------------------
    /** Start playback from the current time. No-op if already playing. */
    play() {
        if (this.destroyed || this.playing)
            return;
        if (this.currentTimeMs >= this.drill.durationMs) {
            this.currentTimeMs = 0;
            this.facingState = makeFacingState();
        }
        this.playing = true;
        this.lastTimestamp = null;
        this.rafId = requestAnimationFrame(this.tick);
    }
    /** Pause playback at the current time. No-op if already paused. */
    pause() {
        this.playing = false;
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        this.lastTimestamp = null;
    }
    /**
     * Seek to an absolute time in milliseconds.
     * Clamps to [0, durationMs]. Resets facing state because the spline is
     * stateless — the correct angle at the seek target is derived fresh.
     */
    seek(ms) {
        if (this.destroyed)
            return;
        const clamped = Math.max(0, Math.min(this.drill.durationMs, ms));
        this.currentTimeMs = clamped;
        this.facingState = makeFacingState();
        if (!this.playing) {
            this.renderAt(clamped);
        }
    }
    /** Enable or disable looping. Takes effect on the next loop boundary. */
    setLoop(loop) {
        this.looping = loop;
    }
    /**
     * Render a single frame at the given time without affecting playback state.
     * Useful for thumbnail generation, scrubber preview, or test harnesses.
     */
    renderAt(ms) {
        if (this.destroyed)
            return;
        const clamped = Math.max(0, Math.min(this.drill.durationMs, ms));
        renderFrame(this.ctx, this.canvas.width, this.canvas.height, this.transform, this.drill, clamped, this.options, this.facingState);
    }
    /** Current playback time in milliseconds. */
    get currentTime() {
        return this.currentTimeMs;
    }
    /** Whether the engine is currently playing. */
    get isPlaying() {
        return this.playing;
    }
    /**
     * Release all resources. The engine is unusable after destroy().
     * Call this when unmounting the canvas element.
     */
    destroy() {
        this.pause();
        this.resizeObserver?.disconnect();
        this.destroyed = true;
    }
    buildTransform() {
        const vp = resolveViewport(this.options.viewport ?? "full");
        return makeTransform(vp, this.canvas.width, this.canvas.height);
    }
}
//# sourceMappingURL=DrillPlayerEngine.js.map