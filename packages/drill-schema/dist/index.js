// ---------------------------------------------------------------------------
// @coachhockeyai/drill-schema — public API
// ---------------------------------------------------------------------------
// Version constants
export { SPEC_VERSION, ZONE_MAP_VERSION, PATH_RESOLVER_VERSION, COMPILED_DRILL_VERSION, } from "./version.js";
// Zone vocabulary
export { ALL_ZONE_IDS, ZONE_MAP_V1, resolveZoneToXY } from "./zones.js";
// Path shape vocabulary
export { ALL_PATH_SHAPES } from "./pathShapes.js";
// Zod schemas (for validation at system boundaries)
export { ZoneIdSchema, PathShapeSchema, LevelSchema, IceSurfaceSchema, PlayerRoleSchema, MovementTypeSchema, DrillMetaSchema, PlayerDefinitionSchema, MoveSegmentSchema, HoldSegmentSchema, SegmentSchema, PlayerTimelineSchema, PassEventSchema, ShotEventSchema, EventSchema, PuckStartSchema, EquipmentPlacementSchema, DrillSpecSchema, } from "./schema.js";
// ---------------------------------------------------------------------------
// v2 — CanonicalDrillSpec
// ---------------------------------------------------------------------------
export { CANONICAL_V2_VERSION } from "./v2/types.js";
export { CanonicalXYSchema, CanonicalEntityKindSchema, CanonicalEntitySchema, PuckOwnershipSchema, CanonicalPuckStateSchema, StepStartTriggerSchema, CanonicalSkateStepSchema, CanonicalSkateBackwardStepSchema, CanonicalPassStepSchema, CanonicalShotStepSchema, CanonicalStepSchema, CanonicalDrillMetaSchema, CanonicalDrillSpecSchema, } from "./v2/schema.js";
export { compileV2, CompileV2Error } from "./v2/compile.js";
//# sourceMappingURL=index.js.map