/**
 * CanonicalDrillSpec v2 — Zod validation schemas.
 *
 * Follows the same Zod v4 patterns as ../schema.ts.
 * Cross-field validation is performed in CanonicalDrillSpecSchema.superRefine().
 */

import { z } from "zod";
import { CANONICAL_V2_VERSION } from "./types.js";

// ---------------------------------------------------------------------------
// Coordinates
// ---------------------------------------------------------------------------

export const CanonicalXYSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  zoneHint: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Entities
// ---------------------------------------------------------------------------

export const CanonicalEntityKindSchema = z.enum([
  "forward",
  "defense",
  "goalie",
  "cone",
  "net",
  "puck",
  "tire",
  "tire-lg",
  "ringette-ring",
  "pad",
  "stickhandler",
  "hockey-stick",
  "coach",
  "person-black",
  "person-red",
  "person-blue",
  "label",
]);

export const CanonicalEntitySchema = z.object({
  id: z.string().min(1),
  kind: CanonicalEntityKindSchema,
  label: z.string().min(1),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  rotation: z.number().optional(),
  team: z.enum(["home", "away"]).optional(),
});

// ---------------------------------------------------------------------------
// Puck state
// ---------------------------------------------------------------------------

export const PuckOwnershipSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("owned"), ownerId: z.string().min(1) }),
  z.object({ kind: z.literal("loose") }),
]);

export const CanonicalPuckStateSchema = z.object({
  puckEntityId: z.string().min(1),
  initialOwnership: PuckOwnershipSchema,
});

// ---------------------------------------------------------------------------
// Step sequencing
// ---------------------------------------------------------------------------

export const StepStartTriggerSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("phase") }),
  z.object({ kind: z.literal("after-step"), stepId: z.string().min(1) }),
  z.object({ kind: z.literal("with-step"), stepId: z.string().min(1) }),
]);

// ---------------------------------------------------------------------------
// Steps — base fields shared by all step kinds
// ---------------------------------------------------------------------------

const baseStepFields = {
  id: z.string().min(1),
  actorId: z.string().min(1),
  phase: z.number().int().min(0),
  order: z.number().int().min(0),
  durationMs: z.number().int().min(1).max(60_000),
  startTrigger: StepStartTriggerSchema.optional(),
};

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

export const CanonicalSkateStepSchema = z
  .object({
    ...baseStepFields,
    kind: z.literal("skate"),
    waypoints: z.array(CanonicalXYSchema),
    targetEntityId: z.string().optional(),
    pathShapeHint: z.string().optional(),
  })
  .refine((s) => s.waypoints.length >= 2 || s.targetEntityId !== undefined, {
    message: "waypoints must have at least 2 entries when targetEntityId is not set",
    path: ["waypoints"],
  });

export const CanonicalSkateBackwardStepSchema = z
  .object({
    ...baseStepFields,
    kind: z.literal("skate-backward"),
    waypoints: z.array(CanonicalXYSchema),
    targetEntityId: z.string().optional(),
    pathShapeHint: z.string().optional(),
  })
  .refine((s) => s.waypoints.length >= 2 || s.targetEntityId !== undefined, {
    message: "waypoints must have at least 2 entries when targetEntityId is not set",
    path: ["waypoints"],
  });

export const CanonicalSkateWithPuckStepSchema = z
  .object({
    ...baseStepFields,
    kind: z.literal("skate-with-puck"),
    waypoints: z.array(CanonicalXYSchema),
    targetEntityId: z.string().optional(),
    pathShapeHint: z.string().optional(),
  })
  .refine((s) => s.waypoints.length >= 2 || s.targetEntityId !== undefined, {
    message: "waypoints must have at least 2 entries when targetEntityId is not set",
    path: ["waypoints"],
  });

export const CanonicalSkateStopStepSchema = z.object({
  ...baseStepFields,
  kind: z.literal("skate-stop"),
  waypoints: z.array(CanonicalXYSchema).min(2),
  stopDuration: z.number().min(0).max(30).optional(),
  pathShapeHint: z.string().optional(),
});

export const CanonicalPassStepSchema = z.object({
  ...baseStepFields,
  kind: z.literal("pass"),
  puckEntityId: z.string().min(1),
  fromPos: CanonicalXYSchema,
  toPos: CanonicalXYSchema,
  receiverId: z.string().min(1),
  passStyle: z.enum(["forehand", "backhand", "saucer"]).optional(),
});

export const CanonicalShotStepSchema = z.object({
  ...baseStepFields,
  kind: z.literal("shot"),
  puckEntityId: z.string().min(1),
  fromPos: CanonicalXYSchema,
  targetPos: CanonicalXYSchema,
  targetEntityId: z.string().optional(),
  shotType: z.enum(["wrist", "snap", "slap", "backhand"]).optional(),
});

export const CanonicalStepSchema = z.discriminatedUnion("kind", [
  CanonicalSkateStepSchema,
  CanonicalSkateBackwardStepSchema,
  CanonicalSkateWithPuckStepSchema,
  CanonicalSkateStopStepSchema,
  CanonicalPassStepSchema,
  CanonicalShotStepSchema,
]);

// ---------------------------------------------------------------------------
// Drill metadata
// ---------------------------------------------------------------------------

export const CanonicalDrillMetaSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  ageGroups: z.array(z.string().min(1)).optional(),
  minPlayers: z.number().int().min(1).optional(),
  maxPlayers: z.number().int().min(1).optional(),
  tags: z.array(z.string().min(1)).optional(),
});

// ---------------------------------------------------------------------------
// Root spec — with cross-field validation
// ---------------------------------------------------------------------------

export const CanonicalDrillSpecSchema = z
  .object({
    version: z.literal(CANONICAL_V2_VERSION),
    meta: CanonicalDrillMetaSchema,
    viewport: z.object({ id: z.string().min(1) }),
    entities: z.array(CanonicalEntitySchema).min(1),
    puck: CanonicalPuckStateSchema,
    steps: z.array(CanonicalStepSchema),
  })
  .superRefine((spec, ctx) => {
    const entityIds = new Set(spec.entities.map((e) => e.id));
    const stepIds = new Set(spec.steps.map((s) => s.id));

    // --- puck entity must exist and have kind "puck" ---
    const puckEntity = spec.entities.find(
      (e) => e.id === spec.puck.puckEntityId,
    );
    if (!puckEntity) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["puck", "puckEntityId"],
        message: `puckEntityId "${spec.puck.puckEntityId}" not found in entities`,
      });
    } else if (puckEntity.kind !== "puck") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["puck", "puckEntityId"],
        message: `entity "${spec.puck.puckEntityId}" has kind "${puckEntity.kind}", expected "puck"`,
      });
    }

    // --- initial ownership ownerId must exist ---
    if (
      spec.puck.initialOwnership.kind === "owned" &&
      !entityIds.has(spec.puck.initialOwnership.ownerId)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["puck", "initialOwnership", "ownerId"],
        message: `ownerId "${spec.puck.initialOwnership.ownerId}" not found in entities`,
      });
    }

    // --- minPlayers <= maxPlayers ---
    if (
      spec.meta.minPlayers !== undefined &&
      spec.meta.maxPlayers !== undefined &&
      spec.meta.minPlayers > spec.meta.maxPlayers
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["meta", "minPlayers"],
        message: `minPlayers (${spec.meta.minPlayers}) must be <= maxPlayers (${spec.meta.maxPlayers})`,
      });
    }

    // --- per-step validation ---
    for (let i = 0; i < spec.steps.length; i++) {
      const step = spec.steps[i]!;

      // actorId must exist in entities
      if (!entityIds.has(step.actorId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["steps", i, "actorId"],
          message: `actorId "${step.actorId}" not found in entities`,
        });
      }

      // pass/shot: puckEntityId must match spec.puck.puckEntityId
      if (step.kind === "pass" || step.kind === "shot") {
        if (step.puckEntityId !== spec.puck.puckEntityId) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["steps", i, "puckEntityId"],
            message: `puckEntityId "${step.puckEntityId}" does not match spec.puck.puckEntityId "${spec.puck.puckEntityId}"`,
          });
        }
      }

      // pass: receiverId must exist
      if (step.kind === "pass" && !entityIds.has(step.receiverId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["steps", i, "receiverId"],
          message: `receiverId "${step.receiverId}" not found in entities`,
        });
      }

      // shot/skate: targetEntityId must exist if set
      if (
        (step.kind === "shot" ||
          step.kind === "skate" ||
          step.kind === "skate-backward" ||
          step.kind === "skate-with-puck") &&
        step.targetEntityId !== undefined &&
        step.targetEntityId !== "" &&
        !entityIds.has(step.targetEntityId)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["steps", i, "targetEntityId"],
          message: `targetEntityId "${step.targetEntityId}" not found in entities`,
        });
      }

      // startTrigger: stepId must exist and must not be self-referential
      if (
        step.startTrigger &&
        (step.startTrigger.kind === "after-step" ||
          step.startTrigger.kind === "with-step")
      ) {
        const refId = step.startTrigger.stepId;
        if (refId === step.id) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["steps", i, "startTrigger", "stepId"],
            message: `startTrigger.stepId "${refId}" must not reference the step's own id`,
          });
        } else if (!stepIds.has(refId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["steps", i, "startTrigger", "stepId"],
            message: `startTrigger.stepId "${refId}" not found in steps`,
          });
        }
      }
    }
  });

// ---------------------------------------------------------------------------
// Schema-derived types
// ---------------------------------------------------------------------------

export type CanonicalXYParsed = z.infer<typeof CanonicalXYSchema>;
export type CanonicalEntityParsed = z.infer<typeof CanonicalEntitySchema>;
export type PuckOwnershipParsed = z.infer<typeof PuckOwnershipSchema>;
export type CanonicalPuckStateParsed = z.infer<typeof CanonicalPuckStateSchema>;
export type StepStartTriggerParsed = z.infer<typeof StepStartTriggerSchema>;
export type CanonicalSkateStepParsed = z.infer<typeof CanonicalSkateStepSchema>;
export type CanonicalSkateBackwardStepParsed = z.infer<
  typeof CanonicalSkateBackwardStepSchema
>;
export type CanonicalSkateWithPuckStepParsed = z.infer<typeof CanonicalSkateWithPuckStepSchema>;
export type CanonicalSkateStopStepParsed = z.infer<typeof CanonicalSkateStopStepSchema>;
export type CanonicalPassStepParsed = z.infer<typeof CanonicalPassStepSchema>;
export type CanonicalShotStepParsed = z.infer<typeof CanonicalShotStepSchema>;
export type CanonicalStepParsed = z.infer<typeof CanonicalStepSchema>;
export type CanonicalDrillMetaParsed = z.infer<typeof CanonicalDrillMetaSchema>;
export type CanonicalDrillSpecParsed = z.infer<typeof CanonicalDrillSpecSchema>;
