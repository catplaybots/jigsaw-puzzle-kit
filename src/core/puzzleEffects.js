export const PLACEMENT_EFFECT_DURATION_MS = 2200;
export const MAX_RESTORED_PLACEMENT_EFFECTS = 20;
export const INTRO_ANIMATION_MAX_PIECES = 300;
export const INTRO_ANIMATION_DURATION_MS = 2500;
export const TRAY_REORDER_TRANSITION_MS = 1260;
export const INTRO_ANIMATION_VARIANTS = {
  BoardScatterFly: "board-scatter-fly",
  RandomCascade: "random-cascade",
};
export const DEFAULT_INTRO_ANIMATION_VARIANT = INTRO_ANIMATION_VARIANTS.BoardScatterFly;

export function createPlacementEffectEntry({
  pieceId,
  name,
  time = Date.now(),
  displayAt = time,
  kind = "live",
}) {
  return {
    pieceId,
    name,
    time,
    displayAt,
    kind,
  };
}

export function getPlacementEffectDisplayAt(entry) {
  return entry?.displayAt ?? entry?.time ?? 0;
}

export function isPlacementEffectActive(entry, now = Date.now()) {
  if (!entry) {
    return false;
  }

  const displayAt = getPlacementEffectDisplayAt(entry);
  return now >= displayAt && now - displayAt < PLACEMENT_EFFECT_DURATION_MS;
}

export function shouldRetainPlacementEffect(entry, now = Date.now()) {
  if (!entry) {
    return false;
  }

  return now - getPlacementEffectDisplayAt(entry) < PLACEMENT_EFFECT_DURATION_MS;
}

export function createRestoredPlacementEffects(snapshot, now = Date.now()) {
  if (!snapshot?.placedPieces?.length) {
    return [];
  }

  return snapshot.placedPieces
    .filter((entry) => entry.placedAt && entry.placedByName)
    .sort((left, right) => left.placedAt - right.placedAt)
    .slice(-MAX_RESTORED_PLACEMENT_EFFECTS)
    .map((entry) =>
      createPlacementEffectEntry({
        pieceId: entry.pieceId,
        name: entry.placedByName,
        time: entry.placedAt,
        displayAt: now,
        kind: "restore",
      }),
    );
}
