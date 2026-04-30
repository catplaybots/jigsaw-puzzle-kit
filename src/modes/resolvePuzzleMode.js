import { createClassicPuzzleMode } from "./classic/classicPuzzleMode.js";
import { PUZZLE_MODE_IDS } from "./constants.js";

const classicMode = createClassicPuzzleMode();

const puzzleModes = new Map([
  [classicMode.id, classicMode],
]);

export function resolvePuzzleMode(modeOrId = PUZZLE_MODE_IDS.Classic) {
  if (modeOrId && typeof modeOrId === "object") {
    return modeOrId;
  }

  return puzzleModes.get(modeOrId) ?? classicMode;
}

export function listPuzzleModes() {
  return Array.from(puzzleModes.values());
}
