# @coachhockeyai/drill-compiler

## Overview

`@coachhockeyai/drill-compiler` transforms an authored [`DrillSpec`](../drill-schema) into a renderer-ready [`CompiledDrill`](../drill-schema/src/compiled.ts). It is the **exclusive consumer** of the authored format and owns all logic for resolving zones and path shapes into spatial data.

### Pipeline

```
DrillSpec  (authored in drill-schema)
   ↓
drill-compiler
   • Validates semantic consistency
   • Resolves zone IDs → normalised XY coordinates
   • Resolves path shape tokens → Catmull-Rom control points
   • Compiles player timelines into timestamped segment tracks
   • Compiles puck flights with spatial trajectories and derived durations
   ↓
CompiledDrill  (contract defined in drill-schema)
   ↓
drill-renderer  (animates, draws rink + players + puck)
```

The renderer never imports or sees `DrillSpec`. The compiler is the only layer that knows about the zone map and path resolver.

---

## Installation

```bash
npm install @coachhockeyai/drill-compiler
```

Or, inside the monorepo:

```json
{
  "dependencies": {
    "@coachhockeyai/drill-compiler": "workspace:*"
  }
}
```

---

## Quick Start

```typescript
import { DrillSpecSchema }    from "@coachhockeyai/drill-schema"
import { compileDrillSpec }   from "@coachhockeyai/drill-compiler"

// 1. Parse and validate at the trust boundary (AI output, user file, API payload)
const drill = DrillSpecSchema.parse(rawJson)

// 2. Compile — returns a CompiledDrill ready for the renderer
const compiled = compileDrillSpec(drill)
```

---

## API

### `compileDrillSpec(drill: DrillSpec): CompiledDrill`

The main entry point. Validates the drill for semantic consistency, then compiles it into a `CompiledDrill`.

Throws an `Error` if semantic validation fails (duplicate player IDs, broken timeline chains, invalid event references, etc.).

```typescript
import { compileDrillSpec } from "@coachhockeyai/drill-compiler"

const compiled = compileDrillSpec(myDrill)
// compiled.players      — array of CompiledPlayer (id, label, startXY)
// compiled.tracks       — array of CompiledPlayerTrack (per-player timestamped segments)
// compiled.puckFlights  — array of CompiledPuckFlight (sorted, non-overlapping)
// compiled.durationMs   — total drill duration
```

---

### `validateSemanticConsistency(drill: DrillSpec): string[]`

Validates the drill without compiling it. Returns an array of human-readable error messages. An empty array means the drill is valid.

```typescript
import { validateSemanticConsistency } from "@coachhockeyai/drill-compiler"

const errors = validateSemanticConsistency(myDrill)
if (errors.length > 0) {
  console.error("Drill has semantic errors:", errors)
}
```

**What is checked:**

| Check | Example error |
|-------|---------------|
| No duplicate player IDs | `"Duplicate player id: F1"` |
| Puck owner exists | `"puck.ownerPlayerId 'X' does not match any player"` |
| Timeline player IDs exist | `"PlayerTimeline references unknown playerId 'X'"` |
| Timeline segment connectivity | `"Segment 2 of player F1: from zone 'slot_high' does not match previous to zone 'left_dot'"` |
| Event player references exist | `"PassEvent 'pass-1' fromPlayer 'X' does not match any player"` |
| Event timing within drill duration | `"Event 'pass-1' atMs 9999 is after drill duration 5000"` |

---

### `resolvePathShapeToControlPoints(from: XY, to: XY, shape: PathShape): readonly XY[]`

Converts a semantic path shape token into a Catmull-Rom control point array for the given start and end positions. Exported for testing and tooling; not needed for normal compilation.

```typescript
import { resolvePathShapeToControlPoints } from "@coachhockeyai/drill-compiler"

const points = resolvePathShapeToControlPoints(
  { x: 20, y: 50 },  // from
  { x: 80, y: 50 },  // to
  "wide_arc_left"
)
// returns [P0, P0, ...interior points, P1, P1]
// Phantom duplicates at start and end are required by the Catmull-Rom formula.
```

**Control point array lengths by shape:**

| Shapes | Points |
|--------|--------|
| `straight`, `diagonal_cut` | 4 (P0, P0, P1, P1) |
| `wide_arc_left/right`, `tight_curl_left/right` | 5 |
| `s_curve`, `board_hug_left/right` | 6 |

---

## Compilation Details

### Zone Resolution

All `ZoneId` strings in the authored spec are resolved against `ZONE_MAP_V1` (from `drill-schema`). The map returns normalised `{ x, y }` coordinates where `x: 0–100` is the defending-to-attacking direction and `y: 0–100` is left-to-right boards.

### Path Shape Resolution

Each `MoveSegment.pathShape` token is expanded into Catmull-Rom control points via a lookup of offset vectors relative to the from→to vector. The offsets are expressed in rink space (not player-relative), so `"wide_arc_left"` always bows toward the left boards regardless of direction of travel.

### Player Track Compilation

For each `PlayerTimeline`:

1. If `startAtMs > 0`, a leading `HoldSegment` is inserted to keep the player stationary from `t=0` until their timeline begins.
2. Each authored segment is compiled with resolved coordinates and control points.
3. A trailing `HoldSegment` is appended to fill any gap between the timeline's end and the total drill duration.

The resulting `CompiledPlayerTrack` has **gapless, non-overlapping coverage** for the full drill duration.

### Puck Flight Compilation

Each `PassEvent` and `ShotEvent` is compiled into a `CompiledPuckFlight`:

- **Passes** — if `durationMs` is omitted, flight duration is derived from Euclidean distance at 25 units/sec, clamped to 200–2000 ms.
- **Shots** — if `durationMs` is omitted, flight duration is derived from distance at 45 units/sec, clamped to 150–800 ms.
- **End position** — passes use the receiver's zone at arrival time; shots default to the net centre (`{ x: 98, y: 50 }`) unless `releaseZone` is specified.

Flights are sorted by `startMs` and validated to be non-overlapping.

---

## Package Structure

```
src/
  compileDrillSpec.ts               — main entry point + player track compilation
  resolvePathShapeToControlPoints.ts — path shape token → Catmull-Rom control points
  validateSemanticConsistency.ts    — semantic validation (returns error strings)
  puck.ts                           — puck flight helpers (duration derivation, trajectory)
  index.ts                          — public API exports
```

---

## Design Principles

**Single consumer of the authored format.** Only `drill-compiler` imports `DrillSpec`. This means zone maps and path resolvers can be upgraded in one place without touching the renderer.

**Non-throwing validation.** `validateSemanticConsistency()` returns an array of error strings rather than throwing. This makes it easy to surface multiple errors at once in editor tooling or CI, without needing try/catch.

**Guaranteed compiler contracts.** `compileDrillSpec()` throws on invalid input rather than emitting a partial `CompiledDrill`. The renderer can safely assume all invariants hold.

**No raw coordinates in the authored format.** Zone IDs are opaque strings until the compiler resolves them. Changing the coordinate system or zone positions is a compiler-only concern.

---

## License

MIT
