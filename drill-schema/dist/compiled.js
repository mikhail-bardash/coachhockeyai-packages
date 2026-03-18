/**
 * CompiledDrill — the playback contract between the compiler and the renderer.
 *
 * ARCHITECTURE RULE:
 *   The renderer must NEVER read DrillSpec directly.
 *   It must only consume CompiledDrill.
 *
 * The compiler (Step 5) produces a CompiledDrill from a DrillSpec by:
 *   1. Resolving all ZoneId references to XY coordinates via ZONE_MAP_V1
 *   2. Resolving all PathShape tokens to sparse Catmull-Rom control points
 *   3. Computing absolute start/end timestamps for every segment and event
 *   4. Computing the puck's spatial position for every pass/shot flight
 *
 * The renderer (Step 6) consumes CompiledDrill only. It:
 *   - Samples Catmull-Rom splines from control points to find player positions at time t
 *   - Determines puck state (attached to player or in flight) at time t
 *   - Never touches zone names or path shape tokens at render time
 *
 * Coordinates:
 *   All XY values in a CompiledDrill use the same normalized convention as ZONE_MAP_V1:
 *     x: 0 → 100  defending-end boards → attacking-end boards
 *     y: 0 → 100  left boards → right boards (authored rink space)
 *
 * Stability:
 *   CompiledDrill is a derived artifact, not a saved authored schema.
 *   It can be recompiled from the DrillSpec at any time.
 *   COMPILED_DRILL_VERSION exists so that cached/persisted compiled drills
 *   can be detected as stale and recompiled when the format changes.
 */
export {};
//# sourceMappingURL=compiled.js.map