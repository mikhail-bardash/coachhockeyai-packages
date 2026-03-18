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
import {
  resolveViewport,
  makeTransform,
  type RinkTransform,
} from "../rink/viewport.js";
import { renderFrame, makeFacingState, type FacingState } from "./renderFrame.js";
import { assignPlayerColors } from "./renderPlayer.js";
import type { RendererOptions } from "../index.js";

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

export class DrillPlayerEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly drill: CompiledDrill;
  private readonly options: RendererOptions;

  private currentTimeMs: number = 0;
  private playing: boolean = false;
  private looping: boolean;
  private rafId: number | null = null;
  private lastTimestamp: number | null = null;
  private destroyed: boolean = false;

  /** Mutable facing angle state — updated each frame. */
  private facingState: FacingState = makeFacingState();
  /** Pre-resolved player colors. */
  private colors: Readonly<Record<string, string>>;
  /** Pre-resolved transform (rebuilt on resize). */
  private transform: RinkTransform;

  private resizeObserver: ResizeObserver | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    drill: CompiledDrill,
    options: RendererOptions = {},
  ) {
    const ctx = canvas.getContext("2d");
    if (ctx === null) throw new Error("[drill-renderer] Could not get 2D context from canvas.");

    this.canvas = canvas;
    this.ctx = ctx;
    this.drill = drill;
    this.looping = options.loop ?? false;
    this.options = options;

    // Resolve colors once — stable for the life of this engine instance
    this.colors = assignPlayerColors(
      drill.players.map((p) => p.playerId),
      options.playerColors,
    );
    this.options = { ...options, playerColors: this.colors };

    this.transform = this.buildTransform();

    // Auto-rebuild transform on canvas resize
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => {
        this.transform = this.buildTransform();
        if (!this.playing) this.renderAt(this.currentTimeMs);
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
  play(): void {
    if (this.destroyed || this.playing) return;
    if (this.currentTimeMs >= this.drill.durationMs) {
      this.currentTimeMs = 0;
      this.facingState = makeFacingState();
    }
    this.playing = true;
    this.lastTimestamp = null;
    this.rafId = requestAnimationFrame(this.tick);
  }

  /** Pause playback at the current time. No-op if already paused. */
  pause(): void {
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
  seek(ms: number): void {
    if (this.destroyed) return;
    const clamped = Math.max(0, Math.min(this.drill.durationMs, ms));
    this.currentTimeMs = clamped;
    this.facingState = makeFacingState();
    if (!this.playing) {
      this.renderAt(clamped);
    }
  }

  /** Enable or disable looping. Takes effect on the next loop boundary. */
  setLoop(loop: boolean): void {
    this.looping = loop;
  }

  /**
   * Render a single frame at the given time without affecting playback state.
   * Useful for thumbnail generation, scrubber preview, or test harnesses.
   */
  renderAt(ms: number): void {
    if (this.destroyed) return;
    const clamped = Math.max(0, Math.min(this.drill.durationMs, ms));
    renderFrame(
      this.ctx,
      this.canvas.width,
      this.canvas.height,
      this.transform,
      this.drill,
      clamped,
      this.options,
      this.facingState,
    );
  }

  /** Current playback time in milliseconds. */
  get currentTime(): number {
    return this.currentTimeMs;
  }

  /** Whether the engine is currently playing. */
  get isPlaying(): boolean {
    return this.playing;
  }

  /**
   * Release all resources. The engine is unusable after destroy().
   * Call this when unmounting the canvas element.
   */
  destroy(): void {
    this.pause();
    this.resizeObserver?.disconnect();
    this.destroyed = true;
  }

  // ---------------------------------------------------------------------------
  // Private
  // ---------------------------------------------------------------------------

  private readonly tick = (timestamp: number): void => {
    if (!this.playing || this.destroyed) return;

    if (this.lastTimestamp !== null) {
      const elapsed = timestamp - this.lastTimestamp;
      this.currentTimeMs += elapsed;
    }
    this.lastTimestamp = timestamp;

    if (this.currentTimeMs >= this.drill.durationMs) {
      if (this.looping) {
        this.currentTimeMs = this.currentTimeMs % this.drill.durationMs;
        this.facingState = makeFacingState();
      } else {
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

  private buildTransform(): RinkTransform {
    const vp = resolveViewport(this.options.viewport ?? "full");
    return makeTransform(vp, this.canvas.width, this.canvas.height);
  }
}
