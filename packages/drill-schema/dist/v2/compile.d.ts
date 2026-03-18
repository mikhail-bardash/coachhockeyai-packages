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
import type { CanonicalDrillSpec } from "./types.js";
import type { CompiledDrill } from "../compiled.js";
export declare class CompileV2Error extends Error {
    constructor(message: string);
}
export declare function compileV2(spec: CanonicalDrillSpec): CompiledDrill;
//# sourceMappingURL=compile.d.ts.map