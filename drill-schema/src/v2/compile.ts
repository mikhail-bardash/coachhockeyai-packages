/**
 * compileV2 — CanonicalDrillSpec v2 → CompiledDrill.
 *
 * Timing model:
 *   1. Group steps by phase. Phase N starts when the latest endAtMs among all
 *      phase N-1 steps is reached (phaseStart[N] = max endAtMs of phase N-1).
 *   2. startTrigger overrides phase-based timing:
 *      - "after-step": start when the referenced step ends
 *      - "with-step":  start when the referenced step starts
 *   3. Dependency resolution uses iterative stabilization (topological-ish).
 *      Steps whose trigger references an unresolved step are deferred.
 *      Any step still unresolved after MAX_ITERATIONS gets absoluteStartMs = 0
 *      (cycle guard).
 *
 * Control points:
 *   Waypoints are converted to Catmull-Rom control points via phantom endpoint
 *   duplication: [P0, P0, ...waypoints, Pn, Pn].
 *   This guarantees ≥4 control points, satisfying the renderer contract.
 *
 * Track building:
 *   For each player entity, we collect all their skate/skate-backward steps,
 *   sort by absoluteStartMs, fill gaps with hold segments, and pad the end.
 *   Players with no skate steps get a single hold segment covering [0, durationMs].
 *
 * Version note:
 *   CompiledDrill.sourceSpecVersion is typed as SpecVersion (literal 1).
 *   We use the SPEC_VERSION constant (= 1) here for renderer compatibility.
 *   TODO: When SpecVersion is widened to include 2, update this to 2 and
 *   remove this comment.
 */

import type {
  CanonicalDrillSpec,
  CanonicalStep,
  CanonicalSkateStep,
  CanonicalSkateBackwardStep,
  CanonicalSkateWithPuckStep,
  CanonicalSkateStopStep,
  CanonicalXY,
} from "./types.js";
import type {
  CompiledDrill,
  CompiledPlayerTrack,
  CompiledMoveSegment,
  CompiledHoldSegment,
  CompiledSegment,
  CompiledPuckFlight,
  CompiledPuckCarryInterval,
  CompiledPlayer,
  ControlPoint,
} from "../compiled.js";
import type { XY } from "../zones.js";
import { SPEC_VERSION, COMPILED_DRILL_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "../version.js";

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export class CompileV2Error extends Error {
  constructor(message: string) {
    super(`[compileV2] ${message}`);
    this.name = "CompileV2Error";
  }
}

// ---------------------------------------------------------------------------
// Timing resolution
// ---------------------------------------------------------------------------

interface StepTiming {
  absoluteStartMs: number;
  absoluteEndMs: number;
}

const MAX_ITERATIONS = 200;

function resolveTimings(
  steps: readonly CanonicalStep[],
): Map<string, StepTiming> {
  const result = new Map<string, StepTiming>();

  // --- Phase-based steps: group by phase, compute phase start times ---
  const phasedSteps = steps.filter(
    (s) => !s.startTrigger || s.startTrigger.kind === "phase",
  );

  // Build phase → max end time map through an ordered pass
  const phaseStart = new Map<number, number>();
  phaseStart.set(0, 0);

  // Collect unique phases in ascending order
  const phases = [...new Set(phasedSteps.map((s) => s.phase))].sort(
    (a, b) => a - b,
  );

  for (const phase of phases) {
    const start = phaseStart.get(phase) ?? 0;
    const phaseSteps = phasedSteps.filter((s) => s.phase === phase);
    let maxEnd = start;

    for (const step of phaseSteps) {
      const end = start + step.durationMs;
      result.set(step.id, { absoluteStartMs: start, absoluteEndMs: end });
      if (end > maxEnd) maxEnd = end;
    }

    // Next phase starts when this phase ends
    if (!phaseStart.has(phase + 1)) {
      phaseStart.set(phase + 1, maxEnd);
    }
  }

  // --- Trigger-based steps: iterative resolution ---
  const triggeredSteps = steps.filter(
    (s) =>
      s.startTrigger &&
      (s.startTrigger.kind === "after-step" ||
        s.startTrigger.kind === "with-step"),
  );

  let iterations = 0;
  let pending = triggeredSteps.filter((s) => !result.has(s.id));

  while (pending.length > 0 && iterations < MAX_ITERATIONS) {
    iterations++;
    const stillPending: CanonicalStep[] = [];

    for (const step of pending) {
      const trigger = step.startTrigger!;
      if (
        trigger.kind !== "after-step" &&
        trigger.kind !== "with-step"
      ) {
        continue;
      }

      const ref = result.get(trigger.stepId);
      if (!ref) {
        stillPending.push(step);
        continue;
      }

      const start =
        trigger.kind === "after-step"
          ? ref.absoluteEndMs
          : ref.absoluteStartMs;

      result.set(step.id, {
        absoluteStartMs: start,
        absoluteEndMs: start + step.durationMs,
      });
    }

    if (stillPending.length === pending.length) {
      // No progress — cycle detected; break out
      break;
    }
    pending = stillPending;
  }

  // Cycle guard: any step still unresolved gets absoluteStartMs = 0
  for (const step of steps) {
    if (!result.has(step.id)) {
      result.set(step.id, {
        absoluteStartMs: 0,
        absoluteEndMs: step.durationMs,
      });
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// Control points
// ---------------------------------------------------------------------------

/**
 * Convert an ordered waypoint array to Catmull-Rom control points.
 * Uses phantom endpoint duplication to guarantee ≥4 control points.
 */
function waypointsToControlPoints(
  waypoints: readonly CanonicalXY[],
): ControlPoint[] {
  if (waypoints.length < 2) {
    throw new CompileV2Error(
      `waypointsToControlPoints requires at least 2 waypoints, got ${waypoints.length}`,
    );
  }

  const first = waypoints[0]!;
  const last = waypoints[waypoints.length - 1]!;

  // Strip zoneHint — ControlPoint is XY only
  const pts: ControlPoint[] = waypoints.map((w) => ({ x: w.x, y: w.y }));

  return [
    { x: first.x, y: first.y }, // phantom leading duplicate
    ...pts,
    { x: last.x, y: last.y }, // phantom trailing duplicate
  ];
}

// ---------------------------------------------------------------------------
// Track building
// ---------------------------------------------------------------------------

const DEFAULT_STOP_DURATION_S = 1.5;

type SkateStepWithTiming = {
  step: CanonicalSkateStep | CanonicalSkateBackwardStep | CanonicalSkateWithPuckStep | CanonicalSkateStopStep;
  timing: StepTiming;
};

function buildTrack(
  playerId: string,
  initialXY: XY,
  skateSteps: SkateStepWithTiming[],
  totalDurationMs: number,
): CompiledPlayerTrack {
  // Sort by start time ascending
  const sorted = [...skateSteps].sort(
    (a, b) => a.timing.absoluteStartMs - b.timing.absoluteStartMs,
  );

  const segments: CompiledSegment[] = [];
  let cursor = 0;

  for (const { step, timing } of sorted) {
    const { absoluteStartMs, absoluteEndMs } = timing;

    // Fill gap before this step with a hold at the last known position
    if (absoluteStartMs > cursor) {
      const holdAt: XY =
        segments.length > 0
          ? getEndPosition(segments[segments.length - 1]!, step.waypoints[0]!)
          : initialXY;

      segments.push({
        kind: "hold",
        playerId,
        startAtMs: cursor,
        endAtMs: absoluteStartMs,
        at: holdAt,
      } satisfies CompiledHoldSegment);
    }

    if (step.kind === "skate-stop") {
      // Split into skating move + stop-pause hold
      const stopMs = Math.round((step.stopDuration ?? DEFAULT_STOP_DURATION_S) * 1000);
      const skateEndMs = Math.max(absoluteStartMs + 1, absoluteEndMs - stopMs);

      segments.push({
        kind: "move",
        playerId,
        startAtMs: absoluteStartMs,
        endAtMs: skateEndMs,
        movementType: "skate",
        controlPoints: waypointsToControlPoints(step.waypoints),
      } satisfies CompiledMoveSegment);

      const finalWp = step.waypoints[step.waypoints.length - 1]!;
      segments.push({
        kind: "hold",
        playerId,
        startAtMs: skateEndMs,
        endAtMs: absoluteEndMs,
        at: { x: finalWp.x, y: finalWp.y },
      } satisfies CompiledHoldSegment);
    } else {
      const movementType =
        step.kind === "skate-backward" ? "skate_backward" : "skate";

      segments.push({
        kind: "move",
        playerId,
        startAtMs: absoluteStartMs,
        endAtMs: absoluteEndMs,
        movementType,
        controlPoints: waypointsToControlPoints(step.waypoints),
      } satisfies CompiledMoveSegment);
    }

    cursor = absoluteEndMs;
  }

  // Pad end with a hold at the last known position
  if (cursor < totalDurationMs) {
    const holdAt: XY =
      segments.length > 0
        ? getFinalPosition(segments[segments.length - 1]!)
        : initialXY;

    segments.push({
      kind: "hold",
      playerId,
      startAtMs: cursor,
      endAtMs: totalDurationMs,
      at: holdAt,
    } satisfies CompiledHoldSegment);
  }

  // Edge case: player has no steps at all
  if (segments.length === 0) {
    segments.push({
      kind: "hold",
      playerId,
      startAtMs: 0,
      endAtMs: totalDurationMs,
      at: initialXY,
    } satisfies CompiledHoldSegment);
  }

  return { playerId, segments };
}

/** Extract the end position of a segment (last control point for moves, at for holds). */
function getFinalPosition(seg: CompiledSegment): XY {
  if (seg.kind === "hold") return seg.at;
  const pts = seg.controlPoints;
  return pts[pts.length - 1]!;
}

/**
 * When a hold is inserted before a move, position the player at the start of the
 * upcoming move. Falls back to the end of the previous segment if no waypoints.
 */
function getEndPosition(
  prevSeg: CompiledSegment,
  firstWaypoint: CanonicalXY,
): XY {
  // Hold the player at the start of the upcoming move (where they "should be")
  return { x: firstWaypoint.x, y: firstWaypoint.y };
}

// ---------------------------------------------------------------------------
// Puck flights
// ---------------------------------------------------------------------------

function buildPuckFlights(
  steps: readonly CanonicalStep[],
  timings: Map<string, StepTiming>,
): CompiledPuckFlight[] {
  const flights: CompiledPuckFlight[] = [];

  for (const step of steps) {
    if (step.kind !== "pass" && step.kind !== "shot") continue;

    const timing = timings.get(step.id);
    if (!timing) continue;

    if (step.kind === "pass") {
      flights.push({
        id: step.id,
        kind: "pass",
        startAtMs: timing.absoluteStartMs,
        endAtMs: timing.absoluteEndMs,
        fromPlayer: step.actorId,
        toPlayer: step.receiverId,
        startXY: { x: step.fromPos.x, y: step.fromPos.y },
        endXY: { x: step.toPos.x, y: step.toPos.y },
      });
    } else {
      flights.push({
        id: step.id,
        kind: "shot",
        startAtMs: timing.absoluteStartMs,
        endAtMs: timing.absoluteEndMs,
        fromPlayer: step.actorId,
        startXY: { x: step.fromPos.x, y: step.fromPos.y },
        endXY: { x: step.targetPos.x, y: step.targetPos.y },
      });
    }
  }

  // Sort ascending by startAtMs
  flights.sort((a, b) => a.startAtMs - b.startAtMs);

  return flights;
}

// ---------------------------------------------------------------------------
// targetEntityId resolution
// ---------------------------------------------------------------------------

/**
 * Resolve the resting position of the puck at `atMs` given the compiled flights.
 * Used for static compile-time resolution of targetEntityId skate steps.
 */
function resolvePuckPositionAtMs(
  spec: CanonicalDrillSpec,
  flights: CompiledPuckFlight[],
  atMs: number,
): XY {
  // Inside a flight window: interpolate
  for (const flight of flights) {
    if (atMs >= flight.startAtMs && atMs <= flight.endAtMs) {
      const duration = flight.endAtMs - flight.startAtMs;
      const ft = duration > 0 ? (atMs - flight.startAtMs) / duration : 1;
      return {
        x: flight.startXY.x + (flight.endXY.x - flight.startXY.x) * ft,
        y: flight.startXY.y + (flight.endXY.y - flight.startXY.y) * ft,
      };
    }
  }

  // Walk completed flights to determine current owner / resting position
  let ownerId =
    spec.puck.initialOwnership.kind === "owned"
      ? spec.puck.initialOwnership.ownerId
      : "";
  let lastEndXY: XY | null = null;

  for (const flight of flights) {
    if (flight.endAtMs <= atMs) {
      if (flight.toPlayer !== undefined) {
        ownerId = flight.toPlayer;
        lastEndXY = null;
      } else {
        lastEndXY = flight.endXY;
        ownerId = "";
      }
    } else {
      break;
    }
  }

  if (lastEndXY !== null) return lastEndXY;

  if (ownerId) {
    const ownerEntity = spec.entities.find((e) => e.id === ownerId);
    if (ownerEntity) return { x: ownerEntity.x, y: ownerEntity.y };
  }

  // Fallback: puck entity initial position
  const puckEntity = spec.entities.find((e) => e.kind === "puck");
  return puckEntity ? { x: puckEntity.x, y: puckEntity.y } : { x: 50, y: 50 };
}

/**
 * Pre-process steps that have targetEntityId set.
 * Resolves the target entity's position at absoluteEndMs and appends it
 * as the final waypoint. If no waypoints are provided, the actor's initial
 * position is used as the starting waypoint.
 */
function injectTargetEntityWaypoints(
  spec: CanonicalDrillSpec,
  timings: Map<string, StepTiming>,
  flights: CompiledPuckFlight[],
): readonly CanonicalStep[] {
  return spec.steps.map((step) => {
    if (
      (step.kind !== "skate" &&
        step.kind !== "skate-backward" &&
        step.kind !== "skate-with-puck") ||
      !step.targetEntityId
    ) {
      return step;
    }

    const timing = timings.get(step.id);
    if (!timing) return step;

    const targetEntity = spec.entities.find((e) => e.id === step.targetEntityId);
    if (!targetEntity) return step;

    // Resolve target position
    let targetPos: XY;
    if (targetEntity.kind === "puck") {
      targetPos = resolvePuckPositionAtMs(spec, flights, timing.absoluteEndMs);
    } else {
      targetPos = { x: targetEntity.x, y: targetEntity.y };
    }

    // Build waypoint list: keep any authored waypoints, append target
    let waypoints = [...step.waypoints];
    if (waypoints.length === 0) {
      // No authored waypoints — start from actor's initial position
      const actorEntity = spec.entities.find((e) => e.id === step.actorId);
      waypoints = actorEntity
        ? [{ x: actorEntity.x, y: actorEntity.y }]
        : [{ x: 50, y: 50 }];
    }
    waypoints.push({ x: targetPos.x, y: targetPos.y });

    return { ...step, waypoints };
  });
}

// ---------------------------------------------------------------------------
// Main compiler
// ---------------------------------------------------------------------------

export function compileV2(spec: CanonicalDrillSpec): CompiledDrill {
  // --- Resolve step timings ---
  const timings = resolveTimings(spec.steps);

  // --- Compute total drill duration ---
  let totalDurationMs = 0;
  for (const timing of timings.values()) {
    if (timing.absoluteEndMs > totalDurationMs) {
      totalDurationMs = timing.absoluteEndMs;
    }
  }
  // Minimum 1 ms even for drills with no steps
  if (totalDurationMs <= 0) totalDurationMs = 1;

  // --- Build puck flights early (needed for targetEntityId resolution) ---
  const puckFlights = buildPuckFlights(spec.steps, timings);

  // --- Pre-process targetEntityId steps: inject resolved target as final waypoint ---
  const processedSteps = injectTargetEntityWaypoints(spec, timings, puckFlights);

  // --- Build player entity set (skaters only) ---
  const playerKinds = new Set(["forward", "defense", "goalie", "coach", "person-black", "person-red", "person-blue"]);
  const playerEntities = spec.entities.filter((e) => playerKinds.has(e.kind));

  // --- Group skate steps by actor (use processed steps for correct waypoints) ---
  const skateStepsByActor = new Map<string, SkateStepWithTiming[]>();
  for (const step of processedSteps) {
    if (step.kind !== "skate" && step.kind !== "skate-backward" && step.kind !== "skate-with-puck" && step.kind !== "skate-stop") continue;
    const timing = timings.get(step.id);
    if (!timing) continue;

    let list = skateStepsByActor.get(step.actorId);
    if (!list) {
      list = [];
      skateStepsByActor.set(step.actorId, list);
    }
    list.push({ step, timing });
  }

  // --- Build tracks and compiled players ---
  const tracks: CompiledPlayerTrack[] = [];
  const players: CompiledPlayer[] = [];

  for (const entity of playerEntities) {
    const startXY: XY = { x: entity.x, y: entity.y };
    const stepsForActor = skateStepsByActor.get(entity.id) ?? [];

    tracks.push(
      buildTrack(entity.id, startXY, stepsForActor, totalDurationMs),
    );

    players.push({
      playerId: entity.id,
      label: entity.label,
      startXY,
    });
  }

  // --- Build puck carry intervals (skate-with-puck steps) ---
  const puckCarryIntervals: CompiledPuckCarryInterval[] = [];
  for (const step of spec.steps) {
    if (step.kind !== "skate-with-puck") continue;
    const timing = timings.get(step.id);
    if (!timing) continue;
    puckCarryIntervals.push({
      playerId: step.actorId,
      startAtMs: timing.absoluteStartMs,
      endAtMs: timing.absoluteEndMs,
    });
  }
  puckCarryIntervals.sort((a, b) => a.startAtMs - b.startAtMs);

  // --- Resolve puck start owner ---
  // Empty string signals "loose" to the renderer (matches CompiledDrill contract).
  const puckStartOwner =
    spec.puck.initialOwnership.kind === "owned"
      ? spec.puck.initialOwnership.ownerId
      : "";

  // --- Assemble CompiledDrill ---
  // NOTE: sourceSpecVersion is typed as SpecVersion (literal 1) in CompiledDrill.
  // We use SPEC_VERSION (= 1) here for renderer compatibility while v2 ships.
  // TODO: When SpecVersion is widened to support 2, set sourceSpecVersion to 2.
  return {
    compiledVersion: COMPILED_DRILL_VERSION,
    sourceSpecVersion: SPEC_VERSION,
    sourceZoneMapVersion: ZONE_MAP_VERSION,
    sourcePathResolverVersion: PATH_RESOLVER_VERSION,
    durationMs: totalDurationMs,
    players,
    tracks,
    puckStartOwner,
    puckFlights,
    puckCarryIntervals,
  };
}
