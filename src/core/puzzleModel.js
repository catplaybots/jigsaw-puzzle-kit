import { createPuzzleModel } from "../lib/pieceFactory.js";

function hashSeedKey(value) {
  const text = String(value ?? "");
  let hash = 2166136261;

  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function computeSafetyMarginPercent(tabSize, curvature) {
  const normalizedTabSize = Math.max(0, Number(tabSize) || 0);
  const normalizedCurvature = Math.max(0, Number(curvature) || 0);
  const tabAmplitude = (normalizedTabSize / 200) * 0.65;

  // Bezier control points can push the silhouette to roughly 3x the main tab amplitude,
  // so the render margin needs to grow with bigger tabs to avoid clipping.
  return Math.max(0.24, tabAmplitude * 3.2 + normalizedCurvature / 100 + 0.02);
}

export function createStablePuzzleSeed(seedKey, generationSettings) {
  const imageSeed = hashSeedKey(seedKey);
  const pieceCountSeed = (Number(generationSettings?.pieceCount) || 0) * 131;
  return (imageSeed ^ pieceCountSeed) >>> 0;
}

export function createPlayablePuzzleModel(image, generationSettings, options = {}) {
  return createPuzzleModel(image, {
    pieceCount: generationSettings.pieceCount,
    baseTabSizePercent: computeSafetyMarginPercent(generationSettings.tabSize, generationSettings.curvature),
    puzzleTabSize: generationSettings.tabSize,
    puzzleJitter: generationSettings.curvature,
    pieceRotation: Boolean(generationSettings.pieceRotation),
    seed: createStablePuzzleSeed(
      options.seedKey ?? `${image.naturalWidth}x${image.naturalHeight}`,
      generationSettings,
    ),
  });
}
