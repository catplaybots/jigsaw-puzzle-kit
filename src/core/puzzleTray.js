const DEFAULT_COMPACT_EVERY = 10;

export function createTrayState(pieces, options = {}) {
  return {
    orderedPieceIds: pieces.map((piece) => piece.id),
    compactEvery: options.compactEvery ?? DEFAULT_COMPACT_EVERY,
    compactedPlacedCount: 0,
  };
}

export function compactTrayState(trayState, pieces) {
  const placedIds = new Set(pieces.filter((piece) => piece.placed).map((piece) => piece.id));

  return {
    ...trayState,
    orderedPieceIds: trayState.orderedPieceIds.filter((pieceId) => !placedIds.has(pieceId)),
    compactedPlacedCount: placedIds.size,
  };
}

export function shouldCompactTray(trayState, pieces) {
  const placedCount = pieces.filter((piece) => piece.placed).length;
  return placedCount - trayState.compactedPlacedCount >= trayState.compactEvery;
}

export function deriveTraySlots(trayState, pieces, draggingPieceId, reservationsByPieceId = {}) {
  const pieceById = new Map(pieces.map((piece) => [piece.id, piece]));

  return trayState.orderedPieceIds
    .map((pieceId) => pieceById.get(pieceId))
    .filter(Boolean)
    .map((piece) => {
      const reservation = reservationsByPieceId[piece.id];
      const isReserved = Boolean(reservation);

      return {
        piece,
        reservation,
        isGhost: piece.placed || piece.id === draggingPieceId || !piece.inTray || isReserved,
        isInteractive: piece.inTray && !piece.placed && piece.id !== draggingPieceId && !isReserved,
      };
    });
}
