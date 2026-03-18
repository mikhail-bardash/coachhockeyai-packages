/**
 * CanonicalDrillSpec v2 — TypeScript interfaces.
 *
 * This is the canonical authored representation of a hockey drill.
 * It is stored in the database and is the source of truth for drill content.
 *
 * Three-layer architecture:
 *   EditorState (app-local, interaction-optimized)
 *     → CanonicalDrillSpec v2 (this file, DB storage)
 *     → CompiledDrill (derived at runtime for playback)
 *
 * Design principles:
 *   - Explicit over inferred: puck ownership is never derived from step order
 *   - Discriminated unions: each step kind has exactly the fields it needs
 *   - Raw coordinate fidelity: waypoints are stored as-authored (x/y 0–100)
 *   - Phase/order sequencing: same-phase steps run concurrently; phase N
 *     starts after all phase N-1 steps complete
 *   - Escape hatch: startTrigger overrides phase-based scheduling for
 *     single-dependency cases without a full dependency graph
 */

import type { XY } from "../zones.js";

// ---------------------------------------------------------------------------
// Version
// ---------------------------------------------------------------------------

export const CANONICAL_V2_VERSION = 2 as const;
export type CanonicalV2Version = typeof CANONICAL_V2_VERSION;

// ---------------------------------------------------------------------------
// Coordinates
// ---------------------------------------------------------------------------

/**
 * A waypoint in normalized rink space (x,y ∈ [0, 100]).
 * Extends XY with an optional zone hint for informational/UI purposes.
 * The hint is never used for rendering — only for display and round-tripping.
 */
export interface CanonicalXY extends XY {
  readonly zoneHint?: string;
}

// ---------------------------------------------------------------------------
// Entities
// ---------------------------------------------------------------------------

/** All entity kinds that can appear on the rink in a drill scene. */
export type CanonicalEntityKind =
  | "forward"
  | "defense"
  | "goalie"
  // Equipment / training objects
  | "cone"
  | "net"
  | "puck"
  | "tire"
  | "tire-lg"
  | "ringette-ring"
  | "pad"
  | "stickhandler"
  | "hockey-stick"
  | "coach"
  | "person-black"
  | "person-red"
  | "person-blue"
  | "label";

/**
 * A scene entity: a player, equipment, or the puck.
 * All entities have an id, a kind, a position, and a label.
 *
 * The puck must appear exactly once with kind "puck".
 * Its id is referenced by CanonicalPuckState.puckEntityId and by pass/shot steps.
 */
export interface CanonicalEntity {
  readonly id: string;
  readonly kind: CanonicalEntityKind;
  /** Display label shown on the rendered token (e.g. "C", "D1", "Cone"). */
  readonly label: string;
  /** Starting x position in normalized rink coordinates [0, 100]. */
  readonly x: number;
  /** Starting y position in normalized rink coordinates [0, 100]. */
  readonly y: number;
  /** Initial rotation in degrees clockwise from up (optional). */
  readonly rotation?: number;
  /** Team affiliation (optional, only meaningful for skater/goalie kinds). */
  readonly team?: "home" | "away";
}

// ---------------------------------------------------------------------------
// Puck state
// ---------------------------------------------------------------------------

/**
 * Explicit puck ownership at t=0.
 * Ownership is NEVER inferred from step order or position proximity.
 */
export type PuckOwnership =
  | { readonly kind: "owned"; readonly ownerId: string }
  | { readonly kind: "loose" };

/**
 * Initial puck configuration for a drill.
 * The puck entity must be present in entities[] with kind "puck".
 */
export interface CanonicalPuckState {
  /** ID of the entity with kind "puck" in the entities array. */
  readonly puckEntityId: string;
  /** Who holds the puck at t=0. */
  readonly initialOwnership: PuckOwnership;
}

// ---------------------------------------------------------------------------
// Step sequencing
// ---------------------------------------------------------------------------

/**
 * Controls when a step starts relative to other steps.
 *
 * Default (no trigger): phase-based — the step starts when all steps in the
 * previous phase complete (or at t=0 if phase === 0).
 *
 * Override triggers (startTrigger field):
 *   "phase"      — explicit phase-based (same as default; used when you want
 *                  to be explicit or override a prior trigger setting)
 *   "after-step" — start immediately after a specific step completes
 *   "with-step"  — start at the same time as a specific step starts
 *
 * Trigger references must not form cycles. Self-reference is invalid.
 */
export type StepStartTrigger =
  | { readonly kind: "phase" }
  | { readonly kind: "after-step"; readonly stepId: string }
  | { readonly kind: "with-step"; readonly stepId: string };

// ---------------------------------------------------------------------------
// Steps — base
// ---------------------------------------------------------------------------

interface CanonicalBaseStep {
  /** Unique identifier for this step within the drill. */
  readonly id: string;
  /** ID of the entity performing this step. Must be a player-kind entity. */
  readonly actorId: string;
  /**
   * Phase number (0-based). Steps in the same phase run concurrently.
   * Phase N begins when all steps in phase N-1 are complete.
   * Ignored when startTrigger is set.
   */
  readonly phase: number;
  /** Display order within the phase (0-based). Does not affect timing. */
  readonly order: number;
  /** Duration of this step in milliseconds. */
  readonly durationMs: number;
  /**
   * Optional override for when this step starts.
   * When absent, phase-based scheduling applies.
   */
  readonly startTrigger?: StepStartTrigger;
}

// ---------------------------------------------------------------------------
// Steps — skate
// ---------------------------------------------------------------------------

/**
 * The actor skates forward along a path defined by ordered waypoints.
 * Waypoints are raw authored coordinates — the compiler converts them to
 * Catmull-Rom control points via phantom endpoint duplication.
 * At least 2 waypoints (from + to) are required unless targetEntityId is set,
 * in which case waypoints may be empty (compiler inserts actor start + target pos).
 */
export interface CanonicalSkateStep extends CanonicalBaseStep {
  readonly kind: "skate";
  /**
   * Ordered waypoints defining the skating path.
   * Minimum 2 entries when targetEntityId is absent.
   * May be empty or contain approach waypoints when targetEntityId is set
   * (compiler appends the resolved target position as the final waypoint).
   */
  readonly waypoints: readonly CanonicalXY[];
  /**
   * Optional ID of a target entity (e.g. "puck-0") to skate toward.
   * When set, the compiler resolves the entity's position at this step's
   * absoluteEndMs and injects it as the final waypoint.
   */
  readonly targetEntityId?: string;
  /**
   * Informational path shape hint (e.g. "arc", "straight").
   * Computed at save time from the waypoints. Never used for rendering.
   */
  readonly pathShapeHint?: string;
}

/**
 * The actor skates backward along a path defined by ordered waypoints.
 * Same geometry contract as CanonicalSkateStep; movementType differs at render.
 */
export interface CanonicalSkateBackwardStep extends CanonicalBaseStep {
  readonly kind: "skate-backward";
  /**
   * Ordered waypoints defining the skating path.
   * Minimum 2 entries when targetEntityId is absent.
   * May be empty or contain approach waypoints when targetEntityId is set.
   */
  readonly waypoints: readonly CanonicalXY[];
  /**
   * Optional ID of a target entity to skate toward.
   * Compiler resolves and injects the target position as the final waypoint.
   */
  readonly targetEntityId?: string;
  /**
   * Informational path shape hint.
   * Computed at save time from the waypoints. Never used for rendering.
   */
  readonly pathShapeHint?: string;
}

/**
 * The actor skates forward while controlling the puck for the entire route.
 * Visually identical to a skate path but annotated with a puck indicator.
 * Same geometry contract as CanonicalSkateStep.
 */
export interface CanonicalSkateWithPuckStep extends CanonicalBaseStep {
  readonly kind: "skate-with-puck";
  /**
   * Ordered waypoints defining the skating path.
   * Minimum 2 entries when targetEntityId is absent.
   * May be empty or contain approach waypoints when targetEntityId is set.
   */
  readonly waypoints: readonly CanonicalXY[];
  /**
   * Optional ID of a target entity to skate toward.
   * Compiler resolves and injects the target position as the final waypoint.
   */
  readonly targetEntityId?: string;
  /**
   * Informational path shape hint.
   * Computed at save time from the waypoints. Never used for rendering.
   */
  readonly pathShapeHint?: string;
}

/**
 * The actor skates forward along a path, then comes to a stop at the final waypoint.
 * durationMs covers the entire step including the stop pause.
 * The skating portion ends at (durationMs - stopDuration * 1000) ms;
 * the stop pause fills the remainder.
 */
export interface CanonicalSkateStopStep extends CanonicalBaseStep {
  readonly kind: "skate-stop";
  /** Ordered waypoints defining the skating path. Minimum 2 entries. */
  readonly waypoints: readonly CanonicalXY[];
  /**
   * Duration of the stop pause at the final waypoint, in seconds.
   * Defaults to 1.5 seconds when absent.
   */
  readonly stopDuration?: number;
  /**
   * Informational path shape hint.
   * Computed at save time from the waypoints. Never used for rendering.
   */
  readonly pathShapeHint?: string;
}

// ---------------------------------------------------------------------------
// Steps — puck events
// ---------------------------------------------------------------------------

/**
 * The actor passes the puck to a specific receiver.
 * Puck ownership transfers to receiverId at the end of this step's durationMs.
 */
export interface CanonicalPassStep extends CanonicalBaseStep {
  readonly kind: "pass";
  /** ID of the puck entity being passed. Must match CanonicalPuckState.puckEntityId. */
  readonly puckEntityId: string;
  /** Puck position at pass release. */
  readonly fromPos: CanonicalXY;
  /** Puck position at pass reception. */
  readonly toPos: CanonicalXY;
  /**
   * Entity ID of the intended receiver. Required — ownership is never inferred.
   * Must reference a player-kind entity.
   */
  readonly receiverId: string;
  readonly passStyle?: "forehand" | "backhand" | "saucer";
}

/**
 * The actor shoots the puck toward a target.
 * Puck ownership is released at the start of this step.
 */
export interface CanonicalShotStep extends CanonicalBaseStep {
  readonly kind: "shot";
  /** ID of the puck entity being shot. Must match CanonicalPuckState.puckEntityId. */
  readonly puckEntityId: string;
  /** Puck position at shot release. */
  readonly fromPos: CanonicalXY;
  /** Target position (e.g. net opening, specific zone). */
  readonly targetPos: CanonicalXY;
  /** Optional ID of the target entity (e.g. a net entity). */
  readonly targetEntityId?: string;
  readonly shotType?: "wrist" | "snap" | "slap" | "backhand";
}

// ---------------------------------------------------------------------------
// Step union
// ---------------------------------------------------------------------------

export type CanonicalStep =
  | CanonicalSkateStep
  | CanonicalSkateBackwardStep
  | CanonicalSkateWithPuckStep
  | CanonicalSkateStopStep
  | CanonicalPassStep
  | CanonicalShotStep;

// ---------------------------------------------------------------------------
// Drill metadata
// ---------------------------------------------------------------------------

export interface CanonicalDrillMeta {
  readonly title: string;
  readonly description?: string;
  /** Intended player age groups (e.g. "U10", "U14", "Senior"). */
  readonly ageGroups?: readonly string[];
  /** Minimum number of skaters needed to run the drill. */
  readonly minPlayers?: number;
  /** Maximum number of skaters supported. */
  readonly maxPlayers?: number;
  /** Drill category tags (e.g. "power-play", "breakout", "skating"). */
  readonly tags?: readonly string[];
}

// ---------------------------------------------------------------------------
// Root spec
// ---------------------------------------------------------------------------

/**
 * CanonicalDrillSpec v2 — the complete authored drill.
 *
 * Stored in the database. Compiled to CompiledDrill at runtime for playback.
 */
export interface CanonicalDrillSpec {
  readonly version: CanonicalV2Version;
  readonly meta: CanonicalDrillMeta;
  /** Viewport hint for display — references a RINK_VIEWPORTS id. */
  readonly viewport: { readonly id: string };
  /**
   * All scene entities: players, cones, nets, and the puck.
   * The puck must appear exactly once with kind "puck".
   */
  readonly entities: readonly CanonicalEntity[];
  /** Puck entity reference and initial ownership. */
  readonly puck: CanonicalPuckState;
  /**
   * All drill steps in authored order.
   * Steps with the same phase run concurrently unless startTrigger overrides.
   */
  readonly steps: readonly CanonicalStep[];
}
