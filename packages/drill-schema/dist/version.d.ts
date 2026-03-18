/**
 * Schema version constants.
 *
 * These values are embedded in every saved DrillSpec (via DrillMeta) so that
 * future compilers and readers can detect which vocabulary and resolver rules
 * apply to a given drill without inspecting the content.
 *
 * Rules:
 * - Increment SPEC_VERSION when the DrillSpec shape changes in a breaking way.
 * - Increment ZONE_MAP_VERSION when zone IDs are added/renamed/removed.
 * - Increment PATH_RESOLVER_VERSION when the control-point resolver logic changes
 *   in a way that would produce different spline paths for the same authored spec.
 * - Increment COMPILED_DRILL_VERSION when the CompiledDrill shape changes in a
 *   breaking way — e.g. field renames, segment structure changes, unit changes.
 *
 * Drills saved today must still replay correctly in 2+ years. Never remove a
 * version value without providing a migration path.
 */
export declare const SPEC_VERSION: 1;
export declare const ZONE_MAP_VERSION: 1;
export declare const PATH_RESOLVER_VERSION: 1;
export declare const COMPILED_DRILL_VERSION: 1;
export type SpecVersion = typeof SPEC_VERSION;
export type ZoneMapVersion = typeof ZONE_MAP_VERSION;
export type PathResolverVersion = typeof PATH_RESOLVER_VERSION;
export type CompiledDrillVersion = typeof COMPILED_DRILL_VERSION;
//# sourceMappingURL=version.d.ts.map