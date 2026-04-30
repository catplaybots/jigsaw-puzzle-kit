const ROTATION_OPTIONS = [0, 90, 180, 270];

export const ROTATION_STEP_DEG = 90;
export const QUICK_ROTATE_MOUSE_MS = 300;
export const QUICK_ROTATE_TOUCH_MS = 250;
export const ROTATION_MOVE_THRESHOLD_PX = 5;

function seededRandom(seed) {
  const value = Math.sin(seed * 123.456) * 1000;
  return value - Math.floor(value);
}

export function normalizePieceRotation(rotation) {
  const normalized = Number(rotation) % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

export function isPieceRotationAligned(rotation) {
  return normalizePieceRotation(rotation) === 0;
}

export function createInitialPieceRotation({ enabled, seed, row, col, cols }) {
  if (!enabled) {
    return 0;
  }

  const rotationSeed = Number(seed) + row * cols + col * 31;
  const randomValue = seededRandom(rotationSeed);
  return ROTATION_OPTIONS[Math.floor(randomValue * ROTATION_OPTIONS.length)] ?? 0;
}

export function applyPieceRotationDelta(piece, delta, now = Date.now()) {
  return {
    ...piece,
    rotation: normalizePieceRotation((piece.rotation ?? 0) + delta),
    rotatedAt: now,
  };
}

export function resolveQuickRotateDelta(pointerType, button) {
  if (pointerType === "mouse" && button === 0) {
    return -ROTATION_STEP_DEG;
  }

  return ROTATION_STEP_DEG;
}

export function resolveTouchAssistRotateDelta(pointerX, pieceCenterX) {
  return pointerX < pieceCenterX ? -ROTATION_STEP_DEG : ROTATION_STEP_DEG;
}

export function isQuickRotateGesture(dragging, now = Date.now()) {
  if (!dragging) {
    return false;
  }

  const threshold = dragging.pointerType === "touch" ? QUICK_ROTATE_TOUCH_MS : QUICK_ROTATE_MOUSE_MS;
  return !dragging.moved && !dragging.rotated && now - dragging.startedAt <= threshold;
}
