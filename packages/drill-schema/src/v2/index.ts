/**
 * @coachhockeyai/drill-schema — v2 public API
 *
 * Import via subpath: import { ... } from "@coachhockeyai/drill-schema/v2"
 */

export {
  CANONICAL_V2_VERSION,
} from "./types.js";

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
} from "./types.js";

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
} from "./schema.js";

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
} from "./schema.js";

export { compileV2, CompileV2Error } from "./compile.js";
