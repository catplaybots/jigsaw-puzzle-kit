import {
  DEFAULT_INTRO_ANIMATION_VARIANT,
  INTRO_ANIMATION_DURATION_MS,
  INTRO_ANIMATION_MAX_PIECES,
  TRAY_REORDER_TRANSITION_MS,
} from "../../core/puzzleEffects.js";
import {
  createGenerationSettings,
  createLaunchConfig,
  createViewSettings,
} from "../../core/puzzleSettings.js";
import { derivePuzzleView } from "../../core/puzzleState.js";
import { PUZZLE_MODE_IDS } from "../constants.js";

function shouldRunIntro({ image, model }) {
  return Boolean(
    model &&
    image &&
    model.pieces.length <= INTRO_ANIMATION_MAX_PIECES,
  );
}

export function createClassicPuzzleMode() {
  return Object.freeze({
    id: PUZZLE_MODE_IDS.Classic,
    settings: {
      createGenerationSettings,
      createViewSettings,
      createLaunchConfig,
    },
    session: {
      shouldRunIntro,
    },
    presentation: {
      intro: {
        enabled: true,
        variant: DEFAULT_INTRO_ANIMATION_VARIANT,
        durationMs: INTRO_ANIMATION_DURATION_MS,
      },
      tray: {
        reorderTransitionMs: TRAY_REORDER_TRANSITION_MS,
      },
    },
    view: {
      deriveView: derivePuzzleView,
    },
  });
}
