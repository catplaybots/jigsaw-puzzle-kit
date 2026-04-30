import {
  DEFAULT_CURVATURE,
  DEFAULT_PIECE_ROTATION,
  DEFAULT_PREVIEW_OPACITY,
  DEFAULT_TAB_SIZE,
  DEFAULT_TOUCH_DRAG_OFFSET,
  DEFAULT_TRAY_GAP,
  DEFAULT_TRAY_HEIGHT,
  MAX_CURVATURE,
  MAX_PIECE_COUNT,
  MAX_PREVIEW_OPACITY,
  MAX_TAB_SIZE,
  MAX_TOUCH_DRAG_OFFSET,
  MAX_TRAY_GAP,
  MAX_TRAY_HEIGHT,
  MIN_CURVATURE,
  MIN_PIECE_COUNT,
  MIN_PREVIEW_OPACITY,
  MIN_TAB_SIZE,
  MIN_TOUCH_DRAG_OFFSET,
  MIN_TRAY_GAP,
  MIN_TRAY_HEIGHT,
} from "./constants.js";

function resolveNumericSetting(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function resolveBooleanSetting(value, fallback) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true") {
      return true;
    }
    if (normalized === "false") {
      return false;
    }
  }

  return fallback;
}

export function createGenerationSettings(initialSettings = {}) {
  return {
    pieceCount: Math.round(
      clampNumber(resolveNumericSetting(initialSettings.pieceCount, 48), MIN_PIECE_COUNT, MAX_PIECE_COUNT),
    ),
    tabSize: clampNumber(resolveNumericSetting(initialSettings.tabSize, DEFAULT_TAB_SIZE), MIN_TAB_SIZE, MAX_TAB_SIZE),
    curvature: clampNumber(
      resolveNumericSetting(initialSettings.curvature, DEFAULT_CURVATURE),
      MIN_CURVATURE,
      MAX_CURVATURE,
    ),
    pieceRotation: resolveBooleanSetting(initialSettings.pieceRotation, DEFAULT_PIECE_ROTATION),
  };
}

export function createViewSettings(initialSettings = {}) {
  return {
    previewOpacity: clampNumber(
      resolveNumericSetting(initialSettings.previewOpacity, DEFAULT_PREVIEW_OPACITY),
      MIN_PREVIEW_OPACITY,
      MAX_PREVIEW_OPACITY,
    ),
    trayHeight: clampNumber(
      resolveNumericSetting(initialSettings.trayHeight, DEFAULT_TRAY_HEIGHT),
      MIN_TRAY_HEIGHT,
      MAX_TRAY_HEIGHT,
    ),
    trayGap: clampNumber(resolveNumericSetting(initialSettings.trayGap, DEFAULT_TRAY_GAP), MIN_TRAY_GAP, MAX_TRAY_GAP),
    touchDragOffset: clampNumber(
      resolveNumericSetting(initialSettings.touchDragOffset, DEFAULT_TOUCH_DRAG_OFFSET),
      MIN_TOUCH_DRAG_OFFSET,
      MAX_TOUCH_DRAG_OFFSET,
    ),
  };
}

export function createLaunchConfig(initialImageUrl, initialSettings = {}) {
  return {
    imageUrl: initialImageUrl,
    generation: createGenerationSettings(initialSettings),
    view: createViewSettings(initialSettings),
  };
}
