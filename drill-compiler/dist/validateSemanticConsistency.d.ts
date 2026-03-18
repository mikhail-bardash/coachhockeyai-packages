/**
 * Semantic consistency validation for DrillSpec.
 *
 * Runs AFTER Zod schema validation. Zod ensures structural correctness and
 * closed-enum membership. This function checks cross-reference integrity and
 * authored logic that Zod cannot express.
 *
 * Returns an array of human-readable error strings.
 * Returns an empty array if the drill is consistent.
 * Does NOT throw.
 */
import type { DrillSpec } from "@coachhockeyai/drill-schema";
export declare function validateSemanticConsistency(drill: DrillSpec): string[];
//# sourceMappingURL=validateSemanticConsistency.d.ts.map