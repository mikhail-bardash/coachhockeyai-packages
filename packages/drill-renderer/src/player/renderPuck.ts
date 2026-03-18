/**
 * Puck rendering and state resolution.
 *
 * Puck state at any given time is derived from CompiledDrill.puckFlights:
 *
 *   • If current time falls within a flight window [startAtMs, endAtMs]:
 *     the puck is in flight — linearly interpolated between startXY and endXY.
 *
 *   • Otherwise the puck is attached to its current owner.
 *     Ownership starts at puckStartOwner and transfers to flight.toPlayer at
 *     each flight's endAtMs. Shots have no toPlayer — puck stays at endXY
 *     (net) after a shot until another event resets it.
 *
 * This module is stateless — call resolvePuckState() each frame.
 */

import type { CompiledDrill, XY } from "@coachhockeyai/drill-schema";
import type { RinkTransform } from "../rink/viewport.js";

// ---------------------------------------------------------------------------
// State resolver
// ---------------------------------------------------------------------------

export interface PuckState {
  readonly position: XY;
  readonly inFlight: boolean;
}

/**
 * Resolve the puck's position at `atMs` from the compiled drill.
 * `playerPositions` maps playerId → current XY (caller supplies from track sampling).
 */
export function resolvePuckState(
  drill: CompiledDrill,
  atMs: number,
  playerPositions: ReadonlyMap<string, XY>,
): PuckState {
  const flights = drill.puckFlights;

  // Check if we're inside an active flight window
  for (const flight of flights) {
    if (atMs >= flight.startAtMs && atMs <= flight.endAtMs) {
      const duration = flight.endAtMs - flight.startAtMs;
      const ft = duration > 0 ? (atMs - flight.startAtMs) / duration : 1;
      return {
        position: {
          x: flight.startXY.x + (flight.endXY.x - flight.startXY.x) * ft,
          y: flight.startXY.y + (flight.endXY.y - flight.startXY.y) * ft,
        },
        inFlight: true,
      };
    }
  }

  // Determine current owner: walk flights up to atMs
  let ownerId = drill.puckStartOwner;
  let lastEndXY: XY | null = null;

  for (const flight of flights) {
    if (flight.endAtMs <= atMs) {
      if (flight.toPlayer !== undefined) {
        ownerId = flight.toPlayer;
        lastEndXY = null;
      } else {
        // Shot with no receiver — puck stays at net position
        lastEndXY = flight.endXY;
        ownerId = "";
      }
    } else {
      break; // flights are sorted ascending
    }
  }

  // Apply carry intervals (skate-with-puck): if atMs falls within a carry
  // interval and no flight has ended after the carry started, the carrying
  // player overrides the current owner.
  const carries = drill.puckCarryIntervals ?? [];
  for (const carry of carries) {
    if (carry.startAtMs <= atMs && atMs < carry.endAtMs) {
      let flightSupersedes = false;
      for (const flight of flights) {
        if (flight.endAtMs > carry.startAtMs && flight.endAtMs <= atMs) {
          flightSupersedes = true;
          break;
        }
      }
      if (!flightSupersedes) {
        ownerId = carry.playerId;
        lastEndXY = null;
      }
    }
  }

  // If last event was a shot with no owner, use the net position
  if (lastEndXY !== null) {
    return { position: lastEndXY, inFlight: false };
  }

  // Puck is attached to current owner
  const ownerPos = playerPositions.get(ownerId);
  if (ownerPos !== undefined) {
    return { position: ownerPos, inFlight: false };
  }

  // Fallback: use puck start owner's position
  const startPos = playerPositions.get(drill.puckStartOwner);
  return {
    position: startPos ?? { x: 50, y: 50 },
    inFlight: false,
  };
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

const PUCK_RADIUS_RINK = 0.9;
const PUCK_COLOR = "#111827";
const PUCK_FLIGHT_COLOR = "#374151";

export function renderPuck(
  ctx: CanvasRenderingContext2D,
  t: RinkTransform,
  state: PuckState,
): void {
  const cx = t.rx(state.position.x);
  const cy = t.ry(state.position.y);
  const r = PUCK_RADIUS_RINK * Math.min(t.sx, t.sy);

  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = state.inFlight ? PUCK_FLIGHT_COLOR : PUCK_COLOR;
  ctx.fill();

  if (state.inFlight) {
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = Math.max(0.5, r * 0.15);
    ctx.stroke();
  }
}
