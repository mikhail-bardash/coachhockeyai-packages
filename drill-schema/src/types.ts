import type { SpecVersion, ZoneMapVersion, PathResolverVersion } from "./version.js";
import type { ZoneId } from "./zones.js";
export type { ZoneId } from "./zones.js";
import type { PathShape } from "./pathShapes.js";
export type { PathShape } from "./pathShapes.js";


// ---------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------

/** Coaching audience level — controls AI description vocabulary. */
export type Level = "youth" | "hs" | "college" | "pro";

/** The portion of ice used by the drill. Must preserve true NHL 200×85 ft proportions. */
export type IceSurface =
  | "full_ice"
  | "offensive_half"
  | "defensive_half"
  | "neutral_zone"
  | "quarter_offensive_left"
  | "quarter_offensive_right"
  | "quarter_defensive_left"
  | "quarter_defensive_right";

/** Position role of a player in the drill. */
export type PlayerRole = "F" | "D" | "G" | "C" | "LW" | "RW" | "LD" | "RD" | "P";

/** How a player moves during a segment. "hold" is encoded as a HoldSegment, not a MovementType. */
export type MovementType = "skate" | "skate_backward";

// ---------------------------------------------------------------------------
// DrillMeta
// ---------------------------------------------------------------------------

/**
 * Metadata block that every DrillSpec must carry.
 * Version fields are literals so that saved drills can be validated and routed
 * to the correct compiler/renderer without schema inspection.
 */
export interface DrillMeta {
  specVersion: SpecVersion;
  zoneMapVersion: ZoneMapVersion;
  pathResolverVersion: PathResolverVersion;

  /** Stable string ID for saved drills. Omitted on drafts. */
  id?: string;

  name: string;
  objective: string;

  skillTags: string[];
  level: Level;

  minPlayers: number;
  maxPlayers: number;
  iceSurface: IceSurface;

  /**
   * Hint for AI description generation.
   * "plain" → simple language (youth/hs).
   * "technical" → hockey terminology (college/pro).
   * If omitted, the AI infers from `level`.
   */
  descriptionStyleHint?: "plain" | "technical";
}

// ---------------------------------------------------------------------------
// Players
// ---------------------------------------------------------------------------

export interface PlayerDefinition {
  /** Stable ID referenced throughout timelines and events. e.g. "F1", "D2", "G1" */
  id: string;
  role: PlayerRole;
  team?: "home" | "away" | "neutral";
  /** Zone where this player stands at time 0. */
  startZone: ZoneId;
  /** Short display label shown on the renderer. Defaults to id if omitted. */
  label?: string;
}

// ---------------------------------------------------------------------------
// Timeline segments
// ---------------------------------------------------------------------------

/** Player skates from one zone to another along a curve. */
export interface MoveSegment {
  kind: "move";
  from: ZoneId;
  to: ZoneId;
  /** Semantic curve token — resolved to Catmull-Rom control points by the compiler. */
  pathShape: PathShape;
  durationMs: number;
  movementType: MovementType;
}

/** Player stays stationary at a zone for a given duration. */
export interface HoldSegment {
  kind: "hold";
  at: ZoneId;
  durationMs: number;
}

export type Segment = MoveSegment | HoldSegment;

/**
 * Complete movement plan for one player.
 * Segments are sequential — the end time of segment N is the start time of segment N+1.
 * startAtMs offsets the whole timeline from the global clock's zero.
 */
export interface PlayerTimeline {
  playerId: string;
  /** Milliseconds from drill start before this player begins moving. */
  startAtMs: number;
  segments: Segment[];
}

// ---------------------------------------------------------------------------
// Events (puck state changes)
// ---------------------------------------------------------------------------

/**
 * A pass is a point-in-time event, not a segment.
 * The puck detaches from fromPlayer at atMs and arrives at toPlayer
 * at atMs + durationMs (resolved by the compiler from distance if omitted).
 */
export interface PassEvent {
  kind: "pass";
  id: string;
  atMs: number;
  fromPlayer: string;
  toPlayer: string;
  passStyle?: "forehand" | "backhand" | "saucer";
  /** Zone where the receiver should be when the puck arrives. Used for timing validation. */
  arrivalZone?: ZoneId;
  /** Explicit flight duration in ms. Compiler derives from distance if omitted. */
  durationMs?: number;
}

export interface ShotEvent {
  kind: "shot";
  id: string;
  atMs: number;
  fromPlayer: string;
  target: "net";
  shotType?: "wrist" | "snap" | "slap" | "backhand";
  releaseZone?: ZoneId;
  durationMs?: number;
}

export type DrillEvent = PassEvent | ShotEvent;

// ---------------------------------------------------------------------------
// Puck
// ---------------------------------------------------------------------------

/** Defines which player holds the puck at the start of the drill. */
export interface PuckStart {
  ownerPlayerId: string;
}

// ---------------------------------------------------------------------------
// Equipment
// ---------------------------------------------------------------------------

export interface EquipmentPlacement {
  kind: "cone" | "tire" | "pad" | "gate" | "stickhandling_aid" | "net";
  id: string;
  zone: ZoneId;
  count?: number;
  rotationDeg?: number;
}

// ---------------------------------------------------------------------------
// DrillSpec — the root authored type
// ---------------------------------------------------------------------------

/**
 * The complete authored representation of a drill.
 *
 * This is the format that:
 * - humans edit in the drill editor
 * - the AI outputs when generating drills
 * - the AI reads when generating coaching descriptions
 * - the compiler transforms into CompiledDrill for rendering
 *
 * It intentionally contains NO raw coordinates and NO render-specific data.
 * All spatial information is expressed as ZoneId references.
 * The compiler resolves those into x/y positions and spline control points.
 */
export interface DrillSpec {
  meta: DrillMeta;
  players: PlayerDefinition[];
  puck: PuckStart;
  equipment?: EquipmentPlacement[];
  timelines: PlayerTimeline[];
  events: DrillEvent[];
}
