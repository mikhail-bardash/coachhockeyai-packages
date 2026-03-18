// ---------------------------------------------------------------------------
// @coachhockeyai/drill-schema — public API
// ---------------------------------------------------------------------------

// Version constants
export {
  SPEC_VERSION,
  ZONE_MAP_VERSION,
  PATH_RESOLVER_VERSION,
  COMPILED_DRILL_VERSION,
} from "./version.js";

export type {
  SpecVersion,
  ZoneMapVersion,
  PathResolverVersion,
  CompiledDrillVersion,
} from "./version.js";

// Zone vocabulary
export { ALL_ZONE_IDS, ZONE_MAP_V1, resolveZoneToXY } from "./zones.js";
export type { ZoneId, XY } from "./zones.js";

// Path shape vocabulary
export { ALL_PATH_SHAPES } from "./pathShapes.js";
export type { PathShape } from "./pathShapes.js";

// TypeScript interfaces (source of truth for types)
export type {
  Level,
  IceSurface,
  PlayerRole,
  MovementType,
  DrillMeta,
  PlayerDefinition,
  MoveSegment,
  HoldSegment,
  Segment,
  PlayerTimeline,
  PassEvent,
  ShotEvent,
  DrillEvent,
  PuckStart,
  EquipmentPlacement,
  DrillSpec,
} from "./types.js";

// Zod schemas (for validation at system boundaries)
export {
  ZoneIdSchema,
  PathShapeSchema,
  LevelSchema,
  IceSurfaceSchema,
  PlayerRoleSchema,
  MovementTypeSchema,
  DrillMetaSchema,
  PlayerDefinitionSchema,
  MoveSegmentSchema,
  HoldSegmentSchema,
  SegmentSchema,
  PlayerTimelineSchema,
  PassEventSchema,
  ShotEventSchema,
  EventSchema,
  PuckStartSchema,
  EquipmentPlacementSchema,
  DrillSpecSchema,
} from "./schema.js";

// Compiled playback types (renderer contract — Step 4)
export type {
  ControlPoint,
  CompiledMoveSegment,
  CompiledHoldSegment,
  CompiledSegment,
  CompiledPlayerTrack,
  CompiledPuckFlight,
  CompiledPlayer,
  CompiledDrill,
} from "./compiled.js";

// Schema-derived types (convenience — use types.ts exports above when possible)
export type {
  DrillSpecParsed,
  DrillMetaParsed,
  PlayerDefinitionParsed,
  MoveSegmentParsed,
  HoldSegmentParsed,
  SegmentParsed,
  PlayerTimelineParsed,
  PassEventParsed,
  ShotEventParsed,
  EventParsed,
} from "./schema.js";

// ---------------------------------------------------------------------------
// v2 — CanonicalDrillSpec
// ---------------------------------------------------------------------------

export { CANONICAL_V2_VERSION } from "./v2/types.js";
export type {
  CanonicalV2Version,
  CanonicalXY,
  CanonicalEntityKind,
  CanonicalEntity,
  PuckOwnership,
  CanonicalPuckState,
  StepStartTrigger,
  CanonicalSkateStep,
  CanonicalSkateBackwardStep,
  CanonicalPassStep,
  CanonicalShotStep,
  CanonicalStep,
  CanonicalDrillMeta,
  CanonicalDrillSpec,
} from "./v2/types.js";

export {
  CanonicalXYSchema,
  CanonicalEntityKindSchema,
  CanonicalEntitySchema,
  PuckOwnershipSchema,
  CanonicalPuckStateSchema,
  StepStartTriggerSchema,
  CanonicalSkateStepSchema,
  CanonicalSkateBackwardStepSchema,
  CanonicalPassStepSchema,
  CanonicalShotStepSchema,
  CanonicalStepSchema,
  CanonicalDrillMetaSchema,
  CanonicalDrillSpecSchema,
} from "./v2/schema.js";

export type {
  CanonicalXYParsed,
  CanonicalEntityParsed,
  PuckOwnershipParsed,
  CanonicalPuckStateParsed,
  StepStartTriggerParsed,
  CanonicalSkateStepParsed,
  CanonicalSkateBackwardStepParsed,
  CanonicalPassStepParsed,
  CanonicalShotStepParsed,
  CanonicalStepParsed,
  CanonicalDrillMetaParsed,
  CanonicalDrillSpecParsed,
} from "./v2/schema.js";

export { compileV2, CompileV2Error } from "./v2/compile.js";
