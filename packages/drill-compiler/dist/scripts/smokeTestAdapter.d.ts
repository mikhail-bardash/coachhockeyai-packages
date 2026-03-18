/**
 * Adapter bridge smoke test — runs in the drill-compiler package's ESM context.
 *
 * Exercises the conceptual DiagramSpec → DrillSpec → compileDrillSpec() pipeline
 * using inlined minimal fixtures that mirror the two real DiagramSpec sample objects
 * in the app (sampleMotionDiagram.ts). This avoids app import resolution issues
 * while proving the core translation logic is correct.
 *
 * Run with:
 *   cd packages/drill-compiler && node dist/scripts/smokeTestAdapter.js
 *
 * Two cases:
 *   1. Authoring mode — mirrors SAMPLE_AUTHORED_DIAGRAM (cone weave, 1 player)
 *   2. Timeline mode  — mirrors SAMPLE_MOTION_DIAGRAM (F1→F2 pass + shot, 3 players)
 */
export {};
//# sourceMappingURL=smokeTestAdapter.d.ts.map