/**
 * CompiledDrill — the playback contract between the compiler and the renderer.
 *
 * ARCHITECTURE RULE:
 *   The renderer must NEVER read DrillSpec directly.
 *   It must only consume CompiledDrill.
 *
 * The compiler (Step 5) produces a CompiledDrill from a DrillSpec by:
 *   1. Resolving all ZoneId references to XY coordinates via ZONE_MAP_V1
 *   2. Resolving all PathShape tokens to sparse Catmull-Rom control points
 *   3. Computing absolute start/end timestamps for every segment and event
 *   4. Computing the puck's spatial position for every pass/shot flight
 *
 * The renderer (Step 6) consumes CompiledDrill only. It:
 *   - Samples Catmull-Rom splines from control points to find player positions at time t
 *   - Determines puck state (attached to player or in flight) at time t
 *   - Never touches zone names or path shape tokens at render time
 *
 * Coordinates:
 *   All XY values in a CompiledDrill use the same normalized convention as ZONE_MAP_V1:
 *     x: 0 → 100  defending-end boards → attacking-end boards
 *     y: 0 → 100  left boards → right boards (authored rink space)
 *
 * Stability:
 *   CompiledDrill is a derived artifact, not a saved authored schema.
 *   It can be recompiled from the DrillSpec at any time.
 *   COMPILED_DRILL_VERSION exists so that cached/persisted compiled drills
 *   can be detected as stale and recompiled when the format changes.
 */

import type { XY } from "./zones.js";
import type { MovementType } from "./types.js";
import type {
  CompiledDrillVersion,
  SpecVersion,
  ZoneMapVersion,
  PathResolverVersion,
} from "./version.js";

// Re-export XY so consumers can import it from compiled.ts without knowing
// it lives in zones.ts.
export type { XY } from "./zones.js";

// ---------------------------------------------------------------------------
// Control points
// ---------------------------------------------------------------------------

/**
 * A single Catmull-Rom control point in normalized rink coordinates.
 *
 * The compiler produces an ordered array of these for each CompiledMoveSegment.
 * The renderer samples a Catmull-Rom spline through them to find the player
 * position at any time t within [startAtMs, endAtMs].
 *
 * Compiler contract (always holds — renderer must not defensive-pad):
 *   - controlPoints.length >= 4 for every move segment
 *   - controlPoints[0] is the from-zone anchor (resolved from ZoneId)
 *   - controlPoints[last] is the to-zone anchor
 *   - Intermediate points are determined by the PathShape token
 *   - Straight paths use phantom duplicates of the endpoints to reach the ≥4 minimum
 *     e.g. [P0, P0, P1, P1] for a straight line from P0 to P1
 *
 * The renderer receives render-ready arrays. It calls sampleCatmullRom(points, t)
 * directly — no length checks or padding required.
 */
export type ControlPoint = XY;

// ---------------------------------------------------------------------------
// Compiled segments
// ---------------------------------------------------------------------------

/**
 * A resolved movement segment: the player skates along a compiled spline path.
 *
 * The renderer samples a Catmull-Rom spline through `controlPoints`, parameterized
 * by normalized time t ∈ [0, 1] mapped across [startAtMs, endAtMs].
 */
export interface CompiledMoveSegment {
  readonly kind: "move";
  readonly playerId: string;
  readonly startAtMs: number;
  readonly endAtMs: number;
  readonly movementType: MovementType;
  /**
   * Ordered Catmull-Rom control points. Always ≥4 entries (compiler-padded).
   * First entry = from-zone anchor. Last entry = to-zone anchor.
   * See ControlPoint for the full padding contract.
   */
  readonly controlPoints: readonly ControlPoint[];
}

/**
 * A resolved hold segment: the player is stationary at a fixed rink position.
 */
export interface CompiledHoldSegment {
  readonly kind: "hold";
  readonly playerId: string;
  readonly startAtMs: number;
  readonly endAtMs: number;
  /** Resolved position in normalized rink coordinates. */
  readonly at: XY;
}

/** Union of all compiled segment types. Discriminated on `kind`. */
export type CompiledSegment = CompiledMoveSegment | CompiledHoldSegment;

// ---------------------------------------------------------------------------
// Player track
// ---------------------------------------------------------------------------

/**
 * The complete compiled movement plan for one player.
 *
 * The renderer binary-searches `segments` by timestamp to find the active
 * segment at any time t ∈ [0, CompiledDrill.durationMs].
 *
 * Compiler guarantees (the renderer may assert but must not compensate for violations):
 *   - segments[0].startAtMs === 0
 *   - segments[last].endAtMs === CompiledDrill.durationMs
 *   - segments[i].endAtMs === segments[i+1].startAtMs for all i  (no gaps, no overlaps)
 *
 * Every t in [0, durationMs] is covered by exactly one segment.
 * The compiler inserts CompiledHoldSegments as padding wherever the authored
 * timeline leaves a player stationary or idle (e.g. before their first move,
 * or after their last segment ends before the drill finishes).
 */
export interface CompiledPlayerTrack {
  readonly playerId: string;
  readonly segments: readonly CompiledSegment[];
}

// ---------------------------------------------------------------------------
// Puck flights
// ---------------------------------------------------------------------------

/**
 * A compiled pass or shot: the puck travels between two points over a time window.
 *
 * During [startAtMs, endAtMs] the puck is detached from all players and travels
 * in a straight line from `startXY` to `endXY`. The renderer lerps between them
 * at normalized t = (now - startAtMs) / (endAtMs - startAtMs).
 *
 * Outside of any flight window, the puck is attached to its current owner.
 * Ownership at t=0 is CompiledDrill.puckStartOwner. Ownership transfers to
 * `toPlayer` at endAtMs of each pass flight.
 *
 * `toPlayer` is absent for shots — the puck exits play toward the net.
 *
 * Compiler guarantees (held across the full puckFlights array):
 *   - Flights are sorted by startAtMs ascending.
 *   - No two flights overlap: flights[i].endAtMs <= flights[i+1].startAtMs.
 */
export interface CompiledPuckFlight {
  readonly id: string;
  readonly kind: "pass" | "shot";
  readonly startAtMs: number;
  readonly endAtMs: number;
  readonly fromPlayer: string;
  readonly toPlayer?: string;
  readonly startXY: XY;
  readonly endXY: XY;
}

// ---------------------------------------------------------------------------
// Puck carry intervals
// ---------------------------------------------------------------------------

/**
 * A time window during which a player is carrying the puck (skate-with-puck).
 * During [startAtMs, endAtMs) the puck follows this player's track position.
 * Sorted ascending by startAtMs. Non-overlapping.
 */
export interface CompiledPuckCarryInterval {
  readonly playerId: string;
  readonly startAtMs: number;
  readonly endAtMs: number;
}

// ---------------------------------------------------------------------------
// Compiled player descriptor
// ---------------------------------------------------------------------------

/**
 * Minimal player metadata carried into the compiled format for the renderer.
 *
 * The renderer uses this to draw player tokens with correct labels and colors.
 * Full player metadata (role, team) lives in the source DrillSpec.
 */
export interface CompiledPlayer {
  readonly playerId: string;
  /** Display label shown on the rendered player token. */
  readonly label: string;
  /** Starting position at t=0, resolved from PlayerDefinition.startZone. */
  readonly startXY: XY;
}

// ---------------------------------------------------------------------------
// CompiledDrill — root playback object
// ---------------------------------------------------------------------------

/**
 * The complete compiled playback object for a drill.
 *
 * This is the only format the renderer consumes. It is produced by the compiler
 * (Step 5) and is a fully deterministic, renderer-ready artifact.
 *
 * Version fields allow the renderer (and any caching layer) to detect stale
 * compiled drills and trigger recompilation without inspecting content.
 */
export interface CompiledDrill {
  // --- Version metadata ---

  /** Version of the CompiledDrill format itself. Increment when this shape changes. */
  readonly compiledVersion: CompiledDrillVersion;

  /** Version of the DrillSpec that was compiled. From DrillMeta.specVersion. */
  readonly sourceSpecVersion: SpecVersion;

  /** Zone map version used during compilation. From DrillMeta.zoneMapVersion. */
  readonly sourceZoneMapVersion: ZoneMapVersion;

  /** Path resolver version used during compilation. From DrillMeta.pathResolverVersion. */
  readonly sourcePathResolverVersion: PathResolverVersion;

  // --- Playback data ---

  /** Total drill duration in milliseconds. Equal to the latest segment endAtMs across all tracks. */
  readonly durationMs: number;

  /**
   * All players defined in the drill, in authored order.
   * Used by the renderer to draw initial positions and player tokens.
   */
  readonly players: readonly CompiledPlayer[];

  /**
   * One track per player, each containing the full compiled segment sequence.
   * Keyed implicitly by CompiledPlayerTrack.playerId.
   */
  readonly tracks: readonly CompiledPlayerTrack[];

  /**
   * The playerId of the player who holds the puck at t=0.
   * After t=0, puck ownership is derived by walking the puckFlights array.
   */
  readonly puckStartOwner: string;

  /**
   * All compiled pass and shot flights.
   * Sorted by startAtMs ascending. Non-overlapping. See CompiledPuckFlight for invariants.
   * May be empty if the drill has no pass or shot events.
   */
  readonly puckFlights: readonly CompiledPuckFlight[];

  /**
   * Time windows during which a player carries the puck (skate-with-puck steps).
   * Sorted by startAtMs ascending. Non-overlapping.
   * During a carry interval the puck follows the player's track position,
   * unless a puck flight (pass/shot) takes precedence.
   */
  readonly puckCarryIntervals: readonly CompiledPuckCarryInterval[];
}
