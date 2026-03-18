/**
 * CanonicalDrillSpec v2 — TypeScript interfaces.
 *
 * This is the canonical authored representation of a hockey drill.
 * It is stored in the database and is the source of truth for drill content.
 *
 * Three-layer architecture:
 *   EditorState (app-local, interaction-optimized)
 *     → CanonicalDrillSpec v2 (this file, DB storage)
 *     → CompiledDrill (derived at runtime for playback)
 *
 * Design principles:
 *   - Explicit over inferred: puck ownership is never derived from step order
 *   - Discriminated unions: each step kind has exactly the fields it needs
 *   - Raw coordinate fidelity: waypoints are stored as-authored (x/y 0–100)
 *   - Phase/order sequencing: same-phase steps run concurrently; phase N
 *     starts after all phase N-1 steps complete
 *   - Escape hatch: startTrigger overrides phase-based scheduling for
 *     single-dependency cases without a full dependency graph
 */
// ---------------------------------------------------------------------------
// Version
// ---------------------------------------------------------------------------
export const CANONICAL_V2_VERSION = 2;
//# sourceMappingURL=types.js.map