/**
 * CanonicalDrillSpec v2 — Zod validation schemas.
 *
 * Follows the same Zod v4 patterns as ../schema.ts.
 * Cross-field validation is performed in CanonicalDrillSpecSchema.superRefine().
 */
import { z } from "zod";
export declare const CanonicalXYSchema: z.ZodObject<{
    x: z.ZodNumber;
    y: z.ZodNumber;
    zoneHint: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const CanonicalEntityKindSchema: z.ZodEnum<{
    net: "net";
    cone: "cone";
    tire: "tire";
    pad: "pad";
    label: "label";
    puck: "puck";
    forward: "forward";
    defense: "defense";
    goalie: "goalie";
    "tire-lg": "tire-lg";
    "ringette-ring": "ringette-ring";
    stickhandler: "stickhandler";
    "hockey-stick": "hockey-stick";
    coach: "coach";
    "person-black": "person-black";
    "person-red": "person-red";
    "person-blue": "person-blue";
}>;
export declare const CanonicalEntitySchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<{
        net: "net";
        cone: "cone";
        tire: "tire";
        pad: "pad";
        label: "label";
        puck: "puck";
        forward: "forward";
        defense: "defense";
        goalie: "goalie";
        "tire-lg": "tire-lg";
        "ringette-ring": "ringette-ring";
        stickhandler: "stickhandler";
        "hockey-stick": "hockey-stick";
        coach: "coach";
        "person-black": "person-black";
        "person-red": "person-red";
        "person-blue": "person-blue";
    }>;
    label: z.ZodString;
    x: z.ZodNumber;
    y: z.ZodNumber;
    rotation: z.ZodOptional<z.ZodNumber>;
    team: z.ZodOptional<z.ZodEnum<{
        home: "home";
        away: "away";
    }>>;
}, z.core.$strip>;
export declare const PuckOwnershipSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"owned">;
    ownerId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"loose">;
}, z.core.$strip>], "kind">;
export declare const CanonicalPuckStateSchema: z.ZodObject<{
    puckEntityId: z.ZodString;
    initialOwnership: z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"owned">;
        ownerId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"loose">;
    }, z.core.$strip>], "kind">;
}, z.core.$strip>;
export declare const StepStartTriggerSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"phase">;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"after-step">;
    stepId: z.ZodString;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"with-step">;
    stepId: z.ZodString;
}, z.core.$strip>], "kind">;
export declare const CanonicalSkateStepSchema: z.ZodObject<{
    kind: z.ZodLiteral<"skate">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>;
export declare const CanonicalSkateBackwardStepSchema: z.ZodObject<{
    kind: z.ZodLiteral<"skate-backward">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>;
export declare const CanonicalSkateWithPuckStepSchema: z.ZodObject<{
    kind: z.ZodLiteral<"skate-with-puck">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>;
export declare const CanonicalSkateStopStepSchema: z.ZodObject<{
    kind: z.ZodLiteral<"skate-stop">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    stopDuration: z.ZodOptional<z.ZodNumber>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>;
export declare const CanonicalPassStepSchema: z.ZodObject<{
    kind: z.ZodLiteral<"pass">;
    puckEntityId: z.ZodString;
    fromPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    toPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    receiverId: z.ZodString;
    passStyle: z.ZodOptional<z.ZodEnum<{
        forehand: "forehand";
        backhand: "backhand";
        saucer: "saucer";
    }>>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>;
export declare const CanonicalShotStepSchema: z.ZodObject<{
    kind: z.ZodLiteral<"shot">;
    puckEntityId: z.ZodString;
    fromPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    targetPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    shotType: z.ZodOptional<z.ZodEnum<{
        backhand: "backhand";
        wrist: "wrist";
        snap: "snap";
        slap: "slap";
    }>>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>;
export declare const CanonicalStepSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    kind: z.ZodLiteral<"skate">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"skate-backward">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"skate-with-puck">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"skate-stop">;
    waypoints: z.ZodArray<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    stopDuration: z.ZodOptional<z.ZodNumber>;
    pathShapeHint: z.ZodOptional<z.ZodString>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"pass">;
    puckEntityId: z.ZodString;
    fromPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    toPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    receiverId: z.ZodString;
    passStyle: z.ZodOptional<z.ZodEnum<{
        forehand: "forehand";
        backhand: "backhand";
        saucer: "saucer";
    }>>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>, z.ZodObject<{
    kind: z.ZodLiteral<"shot">;
    puckEntityId: z.ZodString;
    fromPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    targetPos: z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        zoneHint: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    targetEntityId: z.ZodOptional<z.ZodString>;
    shotType: z.ZodOptional<z.ZodEnum<{
        backhand: "backhand";
        wrist: "wrist";
        snap: "snap";
        slap: "slap";
    }>>;
    id: z.ZodString;
    actorId: z.ZodString;
    phase: z.ZodNumber;
    order: z.ZodNumber;
    durationMs: z.ZodNumber;
    startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"phase">;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"after-step">;
        stepId: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"with-step">;
        stepId: z.ZodString;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>], "kind">;
export declare const CanonicalDrillMetaSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    ageGroups: z.ZodOptional<z.ZodArray<z.ZodString>>;
    minPlayers: z.ZodOptional<z.ZodNumber>;
    maxPlayers: z.ZodOptional<z.ZodNumber>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
}, z.core.$strip>;
export declare const CanonicalDrillSpecSchema: z.ZodObject<{
    version: z.ZodLiteral<2>;
    meta: z.ZodObject<{
        title: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        ageGroups: z.ZodOptional<z.ZodArray<z.ZodString>>;
        minPlayers: z.ZodOptional<z.ZodNumber>;
        maxPlayers: z.ZodOptional<z.ZodNumber>;
        tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>;
    viewport: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    entities: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<{
            net: "net";
            cone: "cone";
            tire: "tire";
            pad: "pad";
            label: "label";
            puck: "puck";
            forward: "forward";
            defense: "defense";
            goalie: "goalie";
            "tire-lg": "tire-lg";
            "ringette-ring": "ringette-ring";
            stickhandler: "stickhandler";
            "hockey-stick": "hockey-stick";
            coach: "coach";
            "person-black": "person-black";
            "person-red": "person-red";
            "person-blue": "person-blue";
        }>;
        label: z.ZodString;
        x: z.ZodNumber;
        y: z.ZodNumber;
        rotation: z.ZodOptional<z.ZodNumber>;
        team: z.ZodOptional<z.ZodEnum<{
            home: "home";
            away: "away";
        }>>;
    }, z.core.$strip>>;
    puck: z.ZodObject<{
        puckEntityId: z.ZodString;
        initialOwnership: z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"owned">;
            ownerId: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"loose">;
        }, z.core.$strip>], "kind">;
    }, z.core.$strip>;
    steps: z.ZodArray<z.ZodDiscriminatedUnion<[z.ZodObject<{
        kind: z.ZodLiteral<"skate">;
        waypoints: z.ZodArray<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        targetEntityId: z.ZodOptional<z.ZodString>;
        pathShapeHint: z.ZodOptional<z.ZodString>;
        id: z.ZodString;
        actorId: z.ZodString;
        phase: z.ZodNumber;
        order: z.ZodNumber;
        durationMs: z.ZodNumber;
        startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"phase">;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"after-step">;
            stepId: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"with-step">;
            stepId: z.ZodString;
        }, z.core.$strip>], "kind">>;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"skate-backward">;
        waypoints: z.ZodArray<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        targetEntityId: z.ZodOptional<z.ZodString>;
        pathShapeHint: z.ZodOptional<z.ZodString>;
        id: z.ZodString;
        actorId: z.ZodString;
        phase: z.ZodNumber;
        order: z.ZodNumber;
        durationMs: z.ZodNumber;
        startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"phase">;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"after-step">;
            stepId: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"with-step">;
            stepId: z.ZodString;
        }, z.core.$strip>], "kind">>;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"skate-with-puck">;
        waypoints: z.ZodArray<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        targetEntityId: z.ZodOptional<z.ZodString>;
        pathShapeHint: z.ZodOptional<z.ZodString>;
        id: z.ZodString;
        actorId: z.ZodString;
        phase: z.ZodNumber;
        order: z.ZodNumber;
        durationMs: z.ZodNumber;
        startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"phase">;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"after-step">;
            stepId: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"with-step">;
            stepId: z.ZodString;
        }, z.core.$strip>], "kind">>;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"skate-stop">;
        waypoints: z.ZodArray<z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        stopDuration: z.ZodOptional<z.ZodNumber>;
        pathShapeHint: z.ZodOptional<z.ZodString>;
        id: z.ZodString;
        actorId: z.ZodString;
        phase: z.ZodNumber;
        order: z.ZodNumber;
        durationMs: z.ZodNumber;
        startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"phase">;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"after-step">;
            stepId: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"with-step">;
            stepId: z.ZodString;
        }, z.core.$strip>], "kind">>;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"pass">;
        puckEntityId: z.ZodString;
        fromPos: z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        toPos: z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        receiverId: z.ZodString;
        passStyle: z.ZodOptional<z.ZodEnum<{
            forehand: "forehand";
            backhand: "backhand";
            saucer: "saucer";
        }>>;
        id: z.ZodString;
        actorId: z.ZodString;
        phase: z.ZodNumber;
        order: z.ZodNumber;
        durationMs: z.ZodNumber;
        startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"phase">;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"after-step">;
            stepId: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"with-step">;
            stepId: z.ZodString;
        }, z.core.$strip>], "kind">>;
    }, z.core.$strip>, z.ZodObject<{
        kind: z.ZodLiteral<"shot">;
        puckEntityId: z.ZodString;
        fromPos: z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        targetPos: z.ZodObject<{
            x: z.ZodNumber;
            y: z.ZodNumber;
            zoneHint: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        targetEntityId: z.ZodOptional<z.ZodString>;
        shotType: z.ZodOptional<z.ZodEnum<{
            backhand: "backhand";
            wrist: "wrist";
            snap: "snap";
            slap: "slap";
        }>>;
        id: z.ZodString;
        actorId: z.ZodString;
        phase: z.ZodNumber;
        order: z.ZodNumber;
        durationMs: z.ZodNumber;
        startTrigger: z.ZodOptional<z.ZodDiscriminatedUnion<[z.ZodObject<{
            kind: z.ZodLiteral<"phase">;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"after-step">;
            stepId: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            kind: z.ZodLiteral<"with-step">;
            stepId: z.ZodString;
        }, z.core.$strip>], "kind">>;
    }, z.core.$strip>], "kind">>;
}, z.core.$strip>;
export type CanonicalXYParsed = z.infer<typeof CanonicalXYSchema>;
export type CanonicalEntityParsed = z.infer<typeof CanonicalEntitySchema>;
export type PuckOwnershipParsed = z.infer<typeof PuckOwnershipSchema>;
export type CanonicalPuckStateParsed = z.infer<typeof CanonicalPuckStateSchema>;
export type StepStartTriggerParsed = z.infer<typeof StepStartTriggerSchema>;
export type CanonicalSkateStepParsed = z.infer<typeof CanonicalSkateStepSchema>;
export type CanonicalSkateBackwardStepParsed = z.infer<typeof CanonicalSkateBackwardStepSchema>;
export type CanonicalSkateWithPuckStepParsed = z.infer<typeof CanonicalSkateWithPuckStepSchema>;
export type CanonicalSkateStopStepParsed = z.infer<typeof CanonicalSkateStopStepSchema>;
export type CanonicalPassStepParsed = z.infer<typeof CanonicalPassStepSchema>;
export type CanonicalShotStepParsed = z.infer<typeof CanonicalShotStepSchema>;
export type CanonicalStepParsed = z.infer<typeof CanonicalStepSchema>;
export type CanonicalDrillMetaParsed = z.infer<typeof CanonicalDrillMetaSchema>;
export type CanonicalDrillSpecParsed = z.infer<typeof CanonicalDrillSpecSchema>;
//# sourceMappingURL=schema.d.ts.map