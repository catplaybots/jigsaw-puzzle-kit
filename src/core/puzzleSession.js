export const RESERVATION_TTL_MS = 30_000;
export const RESERVE_BROADCAST_DELAY_MS = 180;
export const RELEASE_VISIBILITY_HOLD_MS = 220;

export function createPuzzleSessionSnapshot({
  sessionId,
  imageUrl,
  generationSettings,
  pieces,
}) {
  return {
    version: 1,
    sessionId,
    imageUrl,
    generationSettings: {
      pieceCount: generationSettings.pieceCount,
      tabSize: generationSettings.tabSize,
      curvature: generationSettings.curvature,
      pieceRotation: Boolean(generationSettings.pieceRotation),
    },
    placedPieces: pieces
      .filter((piece) => piece.placed)
      .map((piece) => ({
        pieceId: piece.id,
        placedById: piece.placedById ?? null,
        placedByName: piece.placedBy ?? "",
        placedAt: piece.placedAt ?? 0,
      })),
    updatedAt: Date.now(),
  };
}

export function canRestorePuzzleSession(snapshot, imageUrl, generationSettings) {
  if (!snapshot || !imageUrl) {
    return false;
  }

  return (
    snapshot.imageUrl === imageUrl &&
    snapshot.generationSettings?.pieceCount === generationSettings.pieceCount &&
    snapshot.generationSettings?.tabSize === generationSettings.tabSize &&
    snapshot.generationSettings?.curvature === generationSettings.curvature &&
    Boolean(snapshot.generationSettings?.pieceRotation) === Boolean(generationSettings.pieceRotation)
  );
}

export function applyPuzzleSessionSnapshot(pieces, snapshot) {
  if (!snapshot) {
    return pieces;
  }

  const placedMap = new Map(snapshot.placedPieces.map((entry) => [entry.pieceId, entry]));

  return pieces.map((piece) => {
    const placedEntry = placedMap.get(piece.id);

    if (!placedEntry) {
      return {
        ...piece,
        placed: false,
        placedBy: null,
        placedById: null,
        placedAt: 0,
        inTray: true,
        boardX: null,
        boardY: null,
        droppedAt: null,
        rotation: piece.rotation,
        rotatedAt: piece.rotatedAt ?? 0,
      };
    }

    return {
      ...piece,
      placed: true,
      placedBy: placedEntry.placedByName,
      placedById: placedEntry.placedById,
      placedAt: placedEntry.placedAt,
      droppedAt: placedEntry.placedAt,
      inTray: false,
      boardX: piece.correctX,
      boardY: piece.correctY,
      rotation: 0,
      rotatedAt: placedEntry.placedAt,
    };
  });
}

export function applyRemotePlacementToPieces(pieces, placement) {
  return pieces.map((piece) => {
    if (piece.id !== placement.pieceId || piece.placed) {
      return piece;
    }

    return {
      ...piece,
      placed: true,
      placedBy: placement.playerName,
      placedById: placement.playerId,
      placedAt: placement.placedAt,
      droppedAt: placement.placedAt,
      inTray: false,
      boardX: piece.correctX,
      boardY: piece.correctY,
      rotation: 0,
      rotatedAt: placement.placedAt,
    };
  });
}

export function isReservationActive(reservation, now = Date.now()) {
  return Boolean(reservation && reservation.expiresAt > now);
}

export function pruneExpiredReservations(reservations, now = Date.now()) {
  let changed = false;
  const nextReservations = {};

  for (const [pieceId, reservation] of Object.entries(reservations)) {
    if (isReservationActive(reservation, now)) {
      nextReservations[pieceId] = reservation;
    } else {
      changed = true;
    }
  }

  return changed ? nextReservations : reservations;
}
