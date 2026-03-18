/**
 * compileDrillSpec — main compiler entrypoint.
 *
 * Transforms an authored DrillSpec into a renderer-ready CompiledDrill.
 *
 * Pipeline:
 *   1. Semantic validation  — throws on cross-reference errors
 *   2. Resolve player data  — build lookup maps, compile CompiledPlayer[]
 *   3. Compute base duration — max timeline end across all authored timelines
 *   4. Compile puck flights  — resolve spatial positions; passes use two-step receiver timing
 *   5. Final duration        — extend to cover any puck flight that ends later
 *   6. Compile player tracks — authored segments → compiled segments + gap padding
 *   7. Assemble CompiledDrill
 *
 * All internal helpers are private to this module.
 */
import type { DrillSpec, CompiledDrill } from "@coachhockeyai/drill-schema";
/**
 * Compiles an authored DrillSpec into a renderer-ready CompiledDrill.
 *
 * Throws a descriptive Error if:
 *   - Semantic validation finds cross-reference errors (unknown player IDs, etc.)
 *   - Puck flights overlap in time (two events fire at the same timestamp)
 */
export declare function compileDrillSpec(drill: DrillSpec): CompiledDrill;
//# sourceMappingURL=compileDrillSpec.d.ts.map