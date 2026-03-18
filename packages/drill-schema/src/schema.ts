/**
 * Zod validation schemas for DrillSpec.
 *
 * These schemas are used at system boundaries only:
 *   - validating AI-generated drill output
 *   - validating drills on API write/read
 *   - validating drills loaded from storage
 *
 * The renderer and animation engine do NOT call Zod.
 * They operate on CompiledDrill (a separate format produced by the compiler).
 *
 * The schema structure is stable through Step 3.
 */

import { z } from "zod";
import { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION } from "./version.js";
import { ALL_ZONE_IDS } from "./zones.js";
import { ALL_PATH_SHAPES } from "./pathShapes.js";

// ---------------------------------------------------------------------------
// Closed enum schemas
// ---------------------------------------------------------------------------

export const ZoneIdSchema = z.enum(ALL_ZONE_IDS);
export const PathShapeSchema = z.enum(ALL_PATH_SHAPES);

// ---------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------

export const LevelSchema = z.enum(["youth", "hs", "college", "pro"]);

export const IceSurfaceSchema = z.enum([
  "full_ice",
  "offensive_half",
  "defensive_half",
  "neutral_zone",
  "quarter_offensive_left",
  "quarter_offensive_right",
  "quarter_defensive_left",
  "quarter_defensive_right",
]);

export const PlayerRoleSchema = z.enum(["F", "D", "G", "C", "LW", "RW", "LD", "RD", "P"]);

export const MovementTypeSchema = z.enum(["skate", "skate_backward"]);

// ---------------------------------------------------------------------------
// DrillMeta
// ---------------------------------------------------------------------------

export const DrillMetaSchema = z.object({
  specVersion: z.literal(SPEC_VERSION),
  zoneMapVersion: z.literal(ZONE_MAP_VERSION),
  pathResolverVersion: z.literal(PATH_RESOLVER_VERSION),

  id: z.string().min(1).optional(),
  name: z.string().min(1),
  objective: z.string().min(1),

  skillTags: z.array(z.string()).max(12),
  level: LevelSchema,

  minPlayers: z.number().int().min(1).max(20),
  maxPlayers: z.number().int().min(1).max(20),
  iceSurface: IceSurfaceSchema,

  descriptionStyleHint: z.enum(["plain", "technical"]).optional(),
});

// ---------------------------------------------------------------------------
// Players
// ---------------------------------------------------------------------------

export const PlayerDefinitionSchema = z.object({
  id: z.string().min(1),
  role: PlayerRoleSchema,
  team: z.enum(["home", "away", "neutral"]).optional(),
  startZone: ZoneIdSchema,
  label: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Timeline segments
// ---------------------------------------------------------------------------

export const MoveSegmentSchema = z.object({
  kind: z.literal("move"),
  from: ZoneIdSchema,
  to: ZoneIdSchema,
  pathShape: PathShapeSchema,
  durationMs: z.number().int().min(1).max(20000),
  movementType: MovementTypeSchema,
});

export const HoldSegmentSchema = z.object({
  kind: z.literal("hold"),
  at: ZoneIdSchema,
  durationMs: z.number().int().min(1).max(20000),
});

export const SegmentSchema = z.discriminatedUnion("kind", [
  MoveSegmentSchema,
  HoldSegmentSchema,
]);

export const PlayerTimelineSchema = z.object({
  playerId: z.string().min(1),
  startAtMs: z.number().int().min(0),
  segments: z.array(SegmentSchema).min(1),
});

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export const PassEventSchema = z.object({
  kind: z.literal("pass"),
  id: z.string().min(1),
  atMs: z.number().int().min(0),
  fromPlayer: z.string().min(1),
  toPlayer: z.string().min(1),
  passStyle: z.enum(["forehand", "backhand", "saucer"]).optional(),
  arrivalZone: ZoneIdSchema.optional(),
  durationMs: z.number().int().min(1).optional(),
});

export const ShotEventSchema = z.object({
  kind: z.literal("shot"),
  id: z.string().min(1),
  atMs: z.number().int().min(0),
  fromPlayer: z.string().min(1),
  target: z.literal("net"),
  shotType: z.enum(["wrist", "snap", "slap", "backhand"]).optional(),
  releaseZone: ZoneIdSchema.optional(),
  durationMs: z.number().int().min(1).optional(),
});

export const EventSchema = z.discriminatedUnion("kind", [
  PassEventSchema,
  ShotEventSchema,
]);

// ---------------------------------------------------------------------------
// Puck + Equipment
// ---------------------------------------------------------------------------

export const PuckStartSchema = z.object({
  ownerPlayerId: z.string().min(1),
});

export const EquipmentPlacementSchema = z.object({
  kind: z.enum(["cone", "tire", "pad", "gate", "stickhandling_aid", "net"]),
  id: z.string().min(1),
  zone: ZoneIdSchema,
  count: z.number().int().min(1).optional(),
  rotationDeg: z.number().optional(),
});

// ---------------------------------------------------------------------------
// DrillSpec — root schema
// ---------------------------------------------------------------------------

export const DrillSpecSchema = z.object({
  meta: DrillMetaSchema,
  players: z.array(PlayerDefinitionSchema).min(1).max(20),
  puck: PuckStartSchema,
  equipment: z.array(EquipmentPlacementSchema).optional(),
  timelines: z.array(PlayerTimelineSchema),
  events: z.array(EventSchema),
});

// ---------------------------------------------------------------------------
// Schema-derived TypeScript types
//
// These are provided as a convenience for consumers that prefer to derive
// types from Zod rather than importing from types.ts.
// Both should produce the same shape — if they diverge, types.ts is authoritative.
// ---------------------------------------------------------------------------

export type DrillSpecParsed = z.infer<typeof DrillSpecSchema>;
export type DrillMetaParsed = z.infer<typeof DrillMetaSchema>;
export type PlayerDefinitionParsed = z.infer<typeof PlayerDefinitionSchema>;
export type MoveSegmentParsed = z.infer<typeof MoveSegmentSchema>;
export type HoldSegmentParsed = z.infer<typeof HoldSegmentSchema>;
export type SegmentParsed = z.infer<typeof SegmentSchema>;
export type PlayerTimelineParsed = z.infer<typeof PlayerTimelineSchema>;
export type PassEventParsed = z.infer<typeof PassEventSchema>;
export type ShotEventParsed = z.infer<typeof ShotEventSchema>;
export type EventParsed = z.infer<typeof EventSchema>;
