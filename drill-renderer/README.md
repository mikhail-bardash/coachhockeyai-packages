# @coachhockeyai/drill-renderer

## Overview

`@coachhockeyai/drill-renderer` consumes a [`CompiledDrill`](../drill-schema/src/compiled.ts) and renders it onto an HTML `<canvas>` with live playback controls. It handles animation, rink drawing, player positioning, puck state, and viewport management.

The renderer is **framework-agnostic** — it takes a raw `HTMLCanvasElement` and has no dependency on React, Vue, or any other UI library. It never imports `DrillSpec` or any authored-format types; it works exclusively with compiled artifacts.

### Pipeline

```
DrillSpec
   ↓
drill-compiler
   ↓
CompiledDrill  (contract defined in drill-schema)
   ↓
drill-renderer
   • Manages play / pause / seek / loop
   • Samples Catmull-Rom splines → player positions at any time
   • Resolves puck attachment and flight state
   • Draws rink (boards, lines, circles, crease, net)
   • Draws player tokens with labels, colors, facing angles
   • Optionally draws motion trails
   • Handles named viewport presets and custom crops
```

---

## Installation

```bash
npm install @coachhockeyai/drill-renderer
```

Or, inside the monorepo:

```json
{
  "dependencies": {
    "@coachhockeyai/drill-renderer": "workspace:*"
  }
}
```

---

## Quick Start

```typescript
import { DrillPlayerEngine } from "@coachhockeyai/drill-renderer"

const canvas = document.getElementById("rink") as HTMLCanvasElement
const engine = new DrillPlayerEngine(canvas, compiled)

engine.play()
```

The engine renders an initial frame immediately on construction.

---

## API

### `DrillPlayerEngine`

The primary class. Owns all mutable playback state and the `requestAnimationFrame` loop.

```typescript
new DrillPlayerEngine(
  canvas: HTMLCanvasElement,
  drill: CompiledDrill,
  options?: RendererOptions
)
```

#### Playback Methods

| Method | Description |
|--------|-------------|
| `play()` | Start or resume playback |
| `pause()` | Pause at the current time |
| `seek(ms: number)` | Jump to a specific time and render one frame |
| `renderAt(ms: number)` | Render a single frame without changing playback state (for scrubbing) |
| `destroy()` | Cancel the animation loop and detach the `ResizeObserver` |

#### Getters

| Method | Returns |
|--------|---------|
| `getCurrentTimeMs()` | Current playback position in milliseconds |
| `getDurationMs()` | Total drill duration in milliseconds |

---

### `RendererOptions`

All options are optional.

```typescript
interface RendererOptions {
  viewport?: ViewportType | ViewportRect  // default: "full"
  showTrails?: boolean                    // default: false
  trailDurationMs?: number               // default: 600
  trailSamples?: number                  // default: 20
  playerColors?: Record<string, string>  // per-player hex color overrides
  backgroundColor?: string              // canvas background color
  loop?: boolean                         // loop at end of drill (default: false)
}
```

---

### Viewport System

The viewport controls which portion of the rink is visible on the canvas. It can be a named preset or a custom rectangle.

#### Named Presets (`ViewportType`)

| Preset | Description |
|--------|-------------|
| `"full"` | Entire rink |
| `"half_left"` | Defensive half (left side, x: 0–50) |
| `"half_right"` | Offensive half (right side, x: 50–100) |
| `"half_top"` | Top half of ice (y: 0–50) |
| `"half_bottom"` | Bottom half of ice (y: 50–100) |
| `"third_left"` | Defensive zone third |
| `"third_center"` | Neutral zone third |
| `"third_right"` | Offensive zone third |
| `"quarter_top_left"` | Top-left quarter |
| `"quarter_top_right"` | Top-right quarter |
| `"quarter_bottom_left"` | Bottom-left quarter |
| `"quarter_bottom_right"` | Bottom-right quarter |
| `"sixth_*"` | Six equal sections (top/bottom × left/center/right) |

#### Custom Rectangle (`ViewportRect`)

```typescript
interface ViewportRect {
  x0: number  // left edge in rink coordinates (0–100)
  x1: number  // right edge
  y0: number  // top edge
  y1: number  // bottom edge
}

// Example: focus on the offensive zone
const engine = new DrillPlayerEngine(canvas, compiled, {
  viewport: { x0: 60, x1: 100, y0: 0, y1: 100 }
})
```

The transform is automatically recomputed when the canvas is resized (via `ResizeObserver`).

---

## Exported Utilities

These are exported for testing, editor tooling, and SVG-based rendering. They are not needed for normal playback.

### `sampleSpline(controlPoints, t): SplineSample`

Evaluates a Catmull-Rom spline at global parameter `t ∈ [0, 1]`. Returns the position and tangent at that point, which the engine uses to compute the player's facing angle.

```typescript
import { sampleSpline } from "@coachhockeyai/drill-renderer"

const { position, tangent } = sampleSpline(track.segments[0].controlPoints, 0.5)
```

### `getFrameAtMs(drill, atMs): AnimatorFrame`

Pure function (no canvas, no side effects) that resolves the full frame state at a given time. Returns player positions, facing angles, and puck state. Used by SVG-based rendering (e.g. an editor board).

```typescript
import { getFrameAtMs } from "@coachhockeyai/drill-renderer"

const frame = getFrameAtMs(compiled, 1500)
// frame.playerPositions  — Map<playerId, XY>
// frame.facingAngles     — Map<playerId, degrees>  (0° = north, CW+)
// frame.puckState        — { position: XY, inFlight: boolean }
```

### `drawRink(ctx, transform)`

Renders the rink onto a canvas context using the given transform. Draws boards, red/blue lines, faceoff circles and dots, crease, and net in NHL proportions.

### `resolveViewport(viewport, canvasWidth, canvasHeight): RinkTransform`

Computes the pixel transform for a viewport preset or custom rect.

### `assignPlayerColors(players, overrides?): Record<string, string>`

Assigns a color to each player, applying any per-player overrides from `RendererOptions.playerColors`.

---

## Rink Coordinate System

The renderer works in normalised rink space inherited from `drill-schema`:

- `x: 0–100` — defending end (`0`) to attacking end (`100`)
- `y: 0–100` — left boards (`0`) to right boards (`100`)
- Centre ice: `{ x: 50, y: 50 }`

The `RinkTransform` maps these coordinates to canvas pixels, accounting for viewport cropping, canvas size, and aspect ratio (NHL: 200 ft × 85 ft).

**Facing angles** are SVG bearing degrees: `0°` points toward the top of the canvas (north), and values increase clockwise.

---

## Example: Scrubbing

```typescript
import { DrillPlayerEngine } from "@coachhockeyai/drill-renderer"

const engine = new DrillPlayerEngine(canvas, compiled, { viewport: "half_right" })

// Hook up a range input for scrubbing
const slider = document.getElementById("scrubber") as HTMLInputElement
slider.max = String(engine.getDurationMs())
slider.addEventListener("input", () => {
  engine.renderAt(Number(slider.value))
})
```

---

## Example: SVG Editor Board

```typescript
import { getFrameAtMs } from "@coachhockeyai/drill-renderer"

function updateSvgBoard(atMs: number) {
  const frame = getFrameAtMs(compiled, atMs)

  for (const [playerId, pos] of frame.playerPositions) {
    const el = document.getElementById(`player-${playerId}`)
    el?.setAttribute("cx", String(pos.x))
    el?.setAttribute("cy", String(pos.y))
  }
}
```

---

## Package Structure

```
src/
  player/
    DrillPlayerEngine.ts  — playback engine class (RAF loop, ResizeObserver, state)
    renderFrame.ts        — pure frame renderer (players, puck, trails)
    sampleSpline.ts       — Catmull-Rom spline sampler
    drillAnimator.ts      — pure getFrameAtMs() for SVG use
    renderPuck.ts         — puck state resolution (attached vs. in-flight)
    renderPlayer.ts       — player token drawing + color assignment
    renderTrail.ts        — motion trail point generation
  rink/
    viewport.ts           — ViewportType presets, ViewportRect, makeTransform()
    drawRink.ts           — rink surface rendering (boards, lines, circles, net)
  index.ts                — public API exports
```

---

## Design Principles

**Framework-agnostic.** Takes a raw `HTMLCanvasElement`. No React, Vue, or DOM framework dependencies.

**Pure rendering core.** `renderFrame()` and `getFrameAtMs()` are pure functions — the same inputs always produce the same outputs. All mutable state (current time, facing angles, playing flag) lives in `DrillPlayerEngine`.

**Viewport at render time.** The viewport transform is applied once per frame, not baked into the compiled data. Switching viewport only requires updating the transform and re-rendering.

**No authored schema imports.** The renderer never sees `DrillSpec`, `ZoneId`, or `PathShape`. It works entirely from `CompiledDrill` coordinates and control points. This means the rendered format and the authored format can evolve independently.

**Efficient segment lookup.** Player segment lookup at any given time uses binary search over the timestamped segment list, keeping per-frame cost low even with many players.

---

## License

MIT
