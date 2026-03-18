# @coachhockeyai/drill-schema

## Overview

`@coachhockeyai/drill-schema` defines the **authored format** for hockey drills — the human-readable (and AI-writable) representation of a drill before it is compiled for playback.

A `DrillSpec` describes players, their movement timelines, and puck events entirely in terms of **named zones** and **semantic path shapes**. It contains no raw coordinates, no spline control points, and no render-specific state. Those concerns belong to the compiler and renderer respectively.

### Pipeline

```
DrillSpec
   ↓
drill-compiler   ← resolves zones → XY, path shapes → Catmull-Rom control points
   ↓
CompiledDrill
   ↓
drill-renderer   ← animates tracks, flies puck, draws rink
```

This package also ships the `CompiledDrill` type contract (in `src/compiled.ts`) so that the compiler and renderer can share a single source of truth for the intermediate format.

---

## Installation

```bash
npm install @coachhockeyai/drill-schema
```

Or, if you are working inside the monorepo, reference it directly:

```json
{
  "dependencies": {
    "@coachhockeyai/drill-schema": "workspace:*"
  }
}
```

---

## Core Concepts

### DrillSpec

`DrillSpec` is the root authored type. Every drill starts here.

```typescript
interface DrillSpec {
  meta: DrillMeta;
  players: PlayerDefinition[];   // 1–20 players
  puck: PuckStart;
  equipment?: EquipmentPlacement[];
  timelines: PlayerTimeline[];
  events: DrillEvent[];          // Pass and shot events
}
```

`DrillSpec` is intentionally free of coordinates. All spatial references go through `ZoneId` strings, which the compiler resolves against `ZONE_MAP_V1`.

#### Metadata

```typescript
interface DrillMeta {
  specVersion: 1;
  zoneMapVersion: 1;
  pathResolverVersion: 1;
  id?: string;
  name: string;
  objective: string;
  skillTags: string[];           // max 12
  level: Level;                  // "youth" | "hs" | "college" | "pro"
  minPlayers: number;            // 1–20
  maxPlayers: number;            // 1–20
  iceSurface: IceSurface;
  descriptionStyleHint?: "plain" | "technical";
}
```

The three `*Version` fields are pinned constants (`SPEC_VERSION`, `ZONE_MAP_VERSION`, `PATH_RESOLVER_VERSION`, all `1`). They allow future evolution of zone maps or path resolver logic without breaking saved drills.

---

### Players

Each player has an `id`, a `role`, an optional `team`, and a `startZone` that places them on the ice at `t = 0`.

```typescript
interface PlayerDefinition {
  id: string;           // e.g. "F1", "F2", "D1", "D2", "G1"
  role: PlayerRole;
  team?: "home" | "away" | "neutral";
  startZone: ZoneId;
  label?: string;       // display label; defaults to id
}
```

**PlayerRole** values:

| Value | Meaning |
|-------|---------|
| `"F"` | Generic forward |
| `"C"` | Centre |
| `"LW"` | Left wing |
| `"RW"` | Right wing |
| `"D"` | Generic defenseman |
| `"LD"` | Left defenseman |
| `"RD"` | Right defenseman |
| `"G"` | Goalie |
| `"P"` | Generic position player |

---

### Zones

The zone vocabulary contains **61 named locations** that tile the rink. Coordinates are normalised: `x` runs `0 → 100` from the defending end to the attacking end, and `y` runs `0 → 100` from the left boards to the right boards (attacking perspective). The centre of the rink is `{ x: 50, y: 50 }`.

All zone IDs are available as the `ALL_ZONE_IDS` tuple and in `ZONE_MAP_V1`. The helper `resolveZoneToXY(zone)` returns a normalised `{ x, y }` point for any zone ID.

**Selected zone categories:**

| Category | Example IDs |
|----------|-------------|
| Centre ice | `center_ice` |
| Neutral zone | `neutral_zone_left`, `neutral_zone_center`, `neutral_zone_right`, `bench_side_neutral`, `far_side_neutral` |
| Offensive blue line | `offensive_blue_line_left/center/right` |
| Defensive blue line | `defensive_blue_line_left/center/right` |
| Offensive dots & circles | `left_dot`, `right_dot`, `left_circle_top`, `right_circle_top`, `left_hash`, `right_hash` |
| Offensive slot & crease | `slot_high`, `slot_mid`, `slot_low`, `crease` |
| Offensive points | `left_point`, `center_point`, `right_point` |
| Offensive corners & boards | `left_corner`, `right_corner`, `left_wall_high`, `right_wall_high` |
| Behind net | `behind_net_left`, `behind_net_center`, `behind_net_right` |
| Goal line | `goal_line_left`, `goal_line_right` |
| Defensive zone (mirrored) | All of the above prefixed with `def_` (e.g. `def_left_dot`, `def_crease`) |

---

### Path Shapes

A `PathShape` is a semantic token that tells the compiler what *curve* to generate for a move segment. The compiler expands it into Catmull-Rom spline control points.

```typescript
type PathShape =
  | "straight"
  | "wide_arc_left"
  | "wide_arc_right"
  | "tight_curl_left"
  | "tight_curl_right"
  | "s_curve"
  | "board_hug_left"
  | "board_hug_right"
  | "diagonal_cut"
```

| Shape | Typical use |
|-------|-------------|
| `straight` | Direct line between two zones |
| `wide_arc_left` | Gradual arc that bows toward the left boards |
| `wide_arc_right` | Gradual arc that bows toward the right boards |
| `tight_curl_left` | Sharp curl to the left (circle drive, give-and-go pivot) |
| `tight_curl_right` | Sharp curl to the right |
| `s_curve` | Double-inflection S-shape (weaving trail, give-and-go) |
| `board_hug_left` | Routes the full path along the left boards |
| `board_hug_right` | Routes the full path along the right boards |
| `diagonal_cut` | Oblique straight line across the zone (backcheck, diagonal drive) |

All valid tokens are exported as the `ALL_PATH_SHAPES` tuple.

---

### Movement Types

The `MovementType` union describes how a player moves during a `MoveSegment`:

```typescript
type MovementType = "skate" | "skate_backward"
```

Stationary time is modelled with a `HoldSegment` (`kind: "hold"`), not a movement type.

---

### Segments and Timelines

A player's movement is a flat list of sequential segments. The end of segment _N_ is the start of segment _N+1_.

```typescript
// Player is moving
interface MoveSegment {
  kind: "move";
  from: ZoneId;
  to: ZoneId;
  pathShape: PathShape;
  durationMs: number;          // 1–20 000
  movementType: MovementType;
}

// Player is stationary
interface HoldSegment {
  kind: "hold";
  at: ZoneId;
  durationMs: number;          // 1–20 000
}

interface PlayerTimeline {
  playerId: string;
  startAtMs: number;           // offset from drill start (0 = immediately)
  segments: Segment[];
}
```

---

### Puck Flights

Puck state changes are modelled as point-in-time `DrillEvent` entries — either a `PassEvent` or a `ShotEvent`.

```typescript
interface PassEvent {
  kind: "pass";
  id: string;
  atMs: number;
  fromPlayer: string;
  toPlayer: string;
  passStyle?: "forehand" | "backhand" | "saucer";
  arrivalZone?: ZoneId;        // where the receiver should be when puck arrives
  durationMs?: number;         // flight duration; compiler derives if omitted
}

interface ShotEvent {
  kind: "shot";
  id: string;
  atMs: number;
  fromPlayer: string;
  target: "net";
  shotType?: "wrist" | "snap" | "slap" | "backhand";
  releaseZone?: ZoneId;
  durationMs?: number;
}
```

The initial puck carrier is set with `PuckStart`:

```typescript
interface PuckStart {
  ownerPlayerId: string;
}
```

---

### Equipment

Optional cones, nets, and other props can be placed at zones:

```typescript
interface EquipmentPlacement {
  kind: "cone" | "tire" | "pad" | "gate" | "stickhandling_aid" | "net";
  id: string;
  zone: ZoneId;
  count?: number;
  rotationDeg?: number;
}
```

---

## Example DrillSpec

The following is a simplified two-on-one rush. `F1` carries up the left side, passes to `F2` who has driven the right wing, and `F2` shoots from the dot while `D1` retreats backward.

```typescript
import type { DrillSpec } from "@coachhockeyai/drill-schema"

const twoOnOneRush: DrillSpec = {
  meta: {
    specVersion: 1,
    zoneMapVersion: 1,
    pathResolverVersion: 1,
    name: "Two-on-One Rush",
    objective: "Attack a two-on-one with a late cross-ice pass and shot",
    skillTags: ["rush", "passing", "shooting", "2-on-1"],
    level: "hs",
    minPlayers: 3,
    maxPlayers: 3,
    iceSurface: "offensive_half",
  },
  players: [
    { id: "F1", role: "LW", team: "home", startZone: "offensive_blue_line_left" },
    { id: "F2", role: "RW", team: "home", startZone: "offensive_blue_line_right" },
    { id: "D1", role: "D",  team: "away", startZone: "slot_high" },
  ],
  puck: { ownerPlayerId: "F1" },
  timelines: [
    {
      playerId: "F1",
      startAtMs: 0,
      segments: [
        { kind: "move", from: "offensive_blue_line_left", to: "left_circle_top", pathShape: "board_hug_left", durationMs: 1200, movementType: "skate" },
        { kind: "hold", at: "left_circle_top", durationMs: 300 },
      ],
    },
    {
      playerId: "F2",
      startAtMs: 0,
      segments: [
        { kind: "move", from: "offensive_blue_line_right", to: "right_dot", pathShape: "wide_arc_right", durationMs: 1800, movementType: "skate" },
        { kind: "hold", at: "right_dot", durationMs: 400 },
      ],
    },
    {
      playerId: "D1",
      startAtMs: 0,
      segments: [
        { kind: "move", from: "slot_high", to: "slot_mid", pathShape: "straight", durationMs: 1600, movementType: "skate_backward" },
      ],
    },
  ],
  events: [
    {
      kind: "pass",
      id: "pass-1",
      atMs: 1200,
      fromPlayer: "F1",
      toPlayer: "F2",
      passStyle: "forehand",
      arrivalZone: "right_dot",
      durationMs: 400,
    },
    {
      kind: "shot",
      id: "shot-1",
      atMs: 1800,
      fromPlayer: "F2",
      target: "net",
      shotType: "wrist",
      releaseZone: "right_dot",
    },
  ],
}
```

---

## Example Workflow

```typescript
import { DrillSpecSchema }          from "@coachhockeyai/drill-schema"
import { compileDrillSpec }         from "@coachhockeyai/drill-compiler"

// 1. Validate raw input at the system boundary (e.g. AI output, user upload)
const parsed = DrillSpecSchema.parse(rawJson)

// 2. Compile to the renderer contract
const compiled = compileDrillSpec(parsed)

// compiled is a CompiledDrill — it contains resolved XY coordinates,
// Catmull-Rom control points, and sorted puck flights.
// Pass it to the renderer; never pass DrillSpec directly.
```

---

## Package Structure

```
src/
  types.ts          — TypeScript interfaces (source of truth)
  schema.ts         — Zod validators (system-boundary validation)
  zones.ts          — ZONE_MAP_V1, ALL_ZONE_IDS, resolveZoneToXY()
  pathShapes.ts     — ALL_PATH_SHAPES tuple
  compiled.ts       — CompiledDrill contract (shared with drill-compiler)
  version.ts        — SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION,
                      COMPILED_DRILL_VERSION
  examples/
    index.ts        — allFixtures array + named exports
    simplePassingWarmup.ts
    twoOnOneRush.ts
    giveAndGo.ts
    breakoutSupportPattern.ts
    boardCycleNetDrive.ts
    cornerCycleOutlet.ts
    pointShotNetDrive.ts
    edgeworkPattern.ts
    backcheckRecovery.ts
    goalieRebound.ts
    hsRushSequence.ts
    defZonePuckRetrieval.ts
index.ts            — public re-exports
```

---

## Design Principles

**Schema separate from renderer.** `DrillSpec` never reaches the renderer. The compiler is the only consumer of authored drills, making the authoring format free to evolve independently of animation concerns.

**Compiler owns coordinate resolution.** Zone IDs and path shape tokens are opaque strings in the authored format. The compiler holds the only mapping from those tokens to rink coordinates and spline geometry. Swapping a zone map or path resolver is a compiler concern, not an authoring concern.

**Zod validates at boundaries, TypeScript owns the interior.** `DrillSpecSchema` (and its sub-schemas) are used when crossing trust boundaries — parsing AI output, loading user files, or accepting API payloads. Internal pipeline operations work directly with TypeScript types.

**Closed vocabularies.** Zone IDs (`ALL_ZONE_IDS`), path shapes (`ALL_PATH_SHAPES`), roles, levels, and surface types are all closed enums. This makes the schema AI-friendly: a language model generating drills selects from a known list rather than inventing strings.

**Versioned for longevity.** Four independent version constants (`specVersion`, `zoneMapVersion`, `pathResolverVersion`, `compiledVersion`) let the pipeline detect mismatched artifacts and migrate saved drills without a flag day.

---

## Example Drills

Twelve fixture drills are included in `src/examples/` and exported from the package. They cover the full range of schema features:

| Fixture | Players | Key features |
|---------|---------|--------------|
| `simplePassingWarmup` | 2 | Basic forehand/backhand pass events |
| `twoOnOneRush` | 3 | Rush timing, moving receiver, shot |
| `giveAndGo` | 2 | `tight_curl_left`, moving receiver, return pass |
| `breakoutSupportPattern` | 5 | `board_hug_left`, `diagonal_cut`, defensive zone outlets |
| `boardCycleNetDrive` | 2 | `board_hug_right`, coordinated timing |
| `cornerCycleOutlet` | 3 | Behind-net movement, corner retrieval |
| `pointShotNetDrive` | 3 | `slap` shot, simultaneous movement, screen |
| `edgeworkPattern` | 1 | Solo skating, all major curve shapes, no events |
| `backcheckRecovery` | 3 | `skate_backward` movement type, no events |
| `goalieRebound` | 3 | Goalie role, shot event, net-crash timing |
| `hsRushSequence` | 4 | `s_curve`, multi-event, backward defense |
| `defZonePuckRetrieval` | 3 | All `def_*` zone anchors, board retrieval |

Import them individually or as a collection:

```typescript
import { allFixtures, twoOnOneRush } from "@coachhockeyai/drill-schema/examples"
```

---

## License

MIT
