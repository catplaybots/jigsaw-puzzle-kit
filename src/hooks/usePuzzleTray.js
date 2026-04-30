import { useEffect, useMemo, useState } from "react";
import { compactTrayState, createTrayState, deriveTraySlots, shouldCompactTray } from "../core/puzzleTray.js";

export function usePuzzleTray(pieces, draggingPieceId, reservationsByPieceId = {}, resetKey = "") {
  const [trayState, setTrayState] = useState(() => createTrayState(pieces));

  useEffect(() => {
    setTrayState(createTrayState(pieces));
  }, [resetKey]);

  useEffect(() => {
    if (!pieces.length) {
      return;
    }

    setTrayState((current) => {
      if (!current.orderedPieceIds.length) {
        return createTrayState(pieces, current);
      }

      const knownIds = new Set(current.orderedPieceIds);
      const appendedIds = pieces.filter((piece) => !knownIds.has(piece.id)).map((piece) => piece.id);
      if (!appendedIds.length) {
        return current;
      }

      return {
        ...current,
        orderedPieceIds: [...current.orderedPieceIds, ...appendedIds],
      };
    });
  }, [pieces, resetKey]);

  useEffect(() => {
    setTrayState((current) => (shouldCompactTray(current, pieces) ? compactTrayState(current, pieces) : current));
  }, [pieces]);

  const traySlots = useMemo(
    () => deriveTraySlots(trayState, pieces, draggingPieceId, reservationsByPieceId),
    [draggingPieceId, pieces, reservationsByPieceId, trayState],
  );

  return {
    trayState,
    traySlots,
  };
}
