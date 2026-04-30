import { clampBoardPosition, getCanvasMetrics, isPieceCorrect } from "./puzzleMath.js";
import { isPieceRotationAligned } from "./puzzleRotation.js";

export function createPuzzleState(model) {
  return {
    pieces: model?.pieces ?? [],
  };
}

export function derivePuzzleView(_model, pieces, traySlots, trayZoom) {
  const placedCount = pieces.filter((piece) => piece.placed).length;

  return {
    placedCount,
    trayZoom,
    traySlots,
  };
}

export function applyPieceDrop({
  draggingPieceId,
  event,
  viewportRect,
  pieces,
  model,
  playerName,
  transform,
  zoom,
  dragOffset,
  now = Date.now(),
}) {
  const effectiveClientX = event.clientX;
  const effectiveClientY = event.clientY - (dragOffset.touchOffsetY ?? 0);
  const insideBoard =
    effectiveClientX >= viewportRect.left &&
    effectiveClientX <= viewportRect.right &&
    effectiveClientY >= viewportRect.top &&
    effectiveClientY <= viewportRect.bottom;

  let placementEvent = null;

  const nextPieces = pieces.map((piece) => {
    if (piece.id !== draggingPieceId) {
      return piece;
    }

    if (!insideBoard) {
      return { ...piece, inTray: true, boardX: null, boardY: null, droppedAt: null };
    }

    const boardMetrics = getCanvasMetrics(piece, zoom);
    const boardOffsetX = boardMetrics.width * dragOffset.offsetRatioX;
    const boardOffsetY = boardMetrics.height * dragOffset.offsetRatioY;

    const pointerOnBoard = {
      x: (effectiveClientX - viewportRect.left - transform.x - boardOffsetX + boardMetrics.offsetX) / transform.zoom,
      y: (effectiveClientY - viewportRect.top - transform.y - boardOffsetY + boardMetrics.offsetY) / transform.zoom,
    };

    if (isPieceCorrect(piece, pointerOnBoard) && isPieceRotationAligned(piece.rotation ?? 0)) {
      placementEvent = {
        pieceId: piece.id,
        name: playerName,
        time: now,
      };

      return {
        ...piece,
        placed: true,
        placedBy: playerName,
        placedAt: now,
        droppedAt: now,
        inTray: false,
        boardX: piece.correctX,
        boardY: piece.correctY,
        rotation: 0,
        rotatedAt: now,
      };
    }

    const clamped = clampBoardPosition(piece, pointerOnBoard, zoom, model);
    return {
      ...piece,
      inTray: false,
      droppedAt: now,
      boardX: clamped.boardX,
      boardY: clamped.boardY,
    };
  });

  return {
    nextPieces,
    placementEvent,
  };
}
