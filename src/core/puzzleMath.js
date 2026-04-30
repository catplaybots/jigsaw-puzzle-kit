import { BOARD_PADDING, MAX_ZOOM, MIN_ZOOM, TITLE_HEIGHT } from "./constants.js";

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function getCanvasMetrics(piece, zoom) {
  const safetyPercent = piece.safetyMarginPercent ?? 0.3;
  const maxDimension = Math.max(piece.baseWidth, piece.baseHeight);
  const extension = maxDimension * safetyPercent;
  const total = (maxDimension + extension * 2) * zoom;
  const offset = {
    x: ((maxDimension + extension * 2) - piece.baseWidth) / 2,
    y: ((maxDimension + extension * 2) - piece.baseHeight) / 2,
  };

  return {
    width: total,
    height: total,
    offsetX: offset.x * zoom,
    offsetY: offset.y * zoom,
  };
}

export function computeTrayZoom(_model, boardZoom) {
  return clamp(boardZoom, MIN_ZOOM, MAX_ZOOM);
}

export function computeFitZoom(model, trayHeight) {
  if (!model) {
    return 1;
  }

  const availableWidth = window.innerWidth - BOARD_PADDING * 2 - 28;
  const availableHeight = window.innerHeight - TITLE_HEIGHT - window.innerHeight * trayHeight - 28;
  const fitZoom = Math.min(availableWidth / model.imageWidth, availableHeight / model.imageHeight) * 0.99;
  return clamp(Number.isFinite(fitZoom) ? fitZoom : 1, MIN_ZOOM, MAX_ZOOM);
}

export function clampBoardPosition(piece, position, zoom, model) {
  const metrics = getCanvasMetrics(piece, zoom);

  return {
    boardX: clamp(position.x, -metrics.offsetX / zoom, model.imageWidth - piece.baseWidth + metrics.offsetX / zoom),
    boardY: clamp(position.y, -metrics.offsetY / zoom, model.imageHeight - piece.baseHeight + metrics.offsetY / zoom),
  };
}

export function isPieceCorrect(piece, position) {
  const toleranceX = piece.baseWidth * 0.45;
  const toleranceY = piece.baseHeight * 0.45;

  return (
    Math.abs(position.x - piece.correctX) <= toleranceX &&
    Math.abs(position.y - piece.correctY) <= toleranceY
  );
}

export function nextZoomValue(currentZoom, delta) {
  return clamp(currentZoom + delta, MIN_ZOOM, MAX_ZOOM);
}
