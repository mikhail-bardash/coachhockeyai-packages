/**
 * Fixture drill library — exported from @coachhockeyai/drill-schema/examples
 *
 * These are realistic authored DrillSpec objects used to:
 *   - prove the schema is practical and expressible
 *   - serve as compiler regression inputs
 *   - provide reference examples for AI prompt engineering
 *   - act as renderer test cases once the renderer exists
 *
 * Import individually or use `allFixtures` for batch processing.
 */

export { simplePassingWarmup } from "./simplePassingWarmup.js";
export { edgeworkPattern } from "./edgeworkPattern.js";
export { giveAndGo } from "./giveAndGo.js";
export { twoOnOneRush } from "./twoOnOneRush.js";
export { pointShotNetDrive } from "./pointShotNetDrive.js";
export { cornerCycleOutlet } from "./cornerCycleOutlet.js";
export { boardCycleNetDrive } from "./boardCycleNetDrive.js";
export { backcheckRecovery } from "./backcheckRecovery.js";
export { goalieRebound } from "./goalieRebound.js";
export { hsRushSequence } from "./hsRushSequence.js";
export { defZonePuckRetrieval } from "./defZonePuckRetrieval.js";
export { breakoutSupportPattern } from "./breakoutSupportPattern.js";

import { simplePassingWarmup } from "./simplePassingWarmup.js";
import { edgeworkPattern } from "./edgeworkPattern.js";
import { giveAndGo } from "./giveAndGo.js";
import { twoOnOneRush } from "./twoOnOneRush.js";
import { pointShotNetDrive } from "./pointShotNetDrive.js";
import { cornerCycleOutlet } from "./cornerCycleOutlet.js";
import { boardCycleNetDrive } from "./boardCycleNetDrive.js";
import { backcheckRecovery } from "./backcheckRecovery.js";
import { goalieRebound } from "./goalieRebound.js";
import { hsRushSequence } from "./hsRushSequence.js";
import { defZonePuckRetrieval } from "./defZonePuckRetrieval.js";
import { breakoutSupportPattern } from "./breakoutSupportPattern.js";

import type { DrillSpec } from "../index.js";

/** All fixture drills in a flat array for batch compilation or testing. */
export const allFixtures: DrillSpec[] = [
  simplePassingWarmup,
  edgeworkPattern,
  giveAndGo,
  twoOnOneRush,
  pointShotNetDrive,
  cornerCycleOutlet,
  boardCycleNetDrive,
  backcheckRecovery,
  goalieRebound,
  hsRushSequence,
  defZonePuckRetrieval,
  breakoutSupportPattern,
];
