import { useEffect, useRef, useState } from "react";
import {
  applyPuzzleSessionSnapshot,
  applyRemotePlacementToPieces,
  canRestorePuzzleSession,
  createPuzzleSessionSnapshot,
  isReservationActive,
  pruneExpiredReservations,
  RELEASE_VISIBILITY_HOLD_MS,
  RESERVATION_TTL_MS,
  RESERVE_BROADCAST_DELAY_MS,
} from "../core/puzzleSession.js";
import { createPlacementEffectEntry, createRestoredPlacementEffects } from "../core/puzzleEffects.js";
import { createPuzzleLocalSnapshotStore } from "../core/puzzleLocalSnapshotStore.js";
import { createBroadcastPuzzleTransport } from "../core/puzzleSessionTransport.js";
import { createPuzzleSessionEventId } from "../protocol.js";

const defaultSnapshotStore = createPuzzleLocalSnapshotStore();

function createPlacementBadgePayload(event) {
  return createPlacementEffectEntry({
    pieceId: event.pieceId,
    name: event.playerName,
    time: event.placedAt,
  });
}

export function usePuzzleSession({
  enabled,
  hydrationEnabled = true,
  sessionId,
  playerId,
  playerName,
  imageUrl,
  generationSettings,
  pieces,
  setPieces,
  setRecentPlacements,
  transport,
  snapshot,
  snapshotStore = defaultSnapshotStore,
}) {
  const [reservationsByPieceId, setReservationsByPieceId] = useState({});
  const [isHydrated, setIsHydrated] = useState(false);
  const reserveTimerRef = useRef(null);
  const activeReservationRef = useRef(null);
  const hydrationKeyRef = useRef("");
  const transportRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setReservationsByPieceId({});
      setIsHydrated(false);
      hydrationKeyRef.current = "";
      return undefined;
    }

    const interval = window.setInterval(() => {
      setReservationsByPieceId((current) => pruneExpiredReservations(current));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !sessionId || !imageUrl) {
      setIsHydrated(false);
      hydrationKeyRef.current = "";
      return;
    }

    if (!hydrationEnabled) {
      setIsHydrated(false);
      hydrationKeyRef.current = "";
      return;
    }

    if (!pieces.length) {
      return;
    }

    const hydrationKey = `${sessionId}|${imageUrl}|${generationSettings.pieceCount}|${generationSettings.tabSize}|${generationSettings.curvature}|${generationSettings.pieceRotation ? 1 : 0}|${snapshot?.updatedAt ?? 0}`;
    if (hydrationKeyRef.current === hydrationKey) {
      return;
    }

    hydrationKeyRef.current = hydrationKey;
    const resolvedSnapshot = snapshot ?? snapshotStore?.load?.(sessionId) ?? null;
    if (canRestorePuzzleSession(resolvedSnapshot, imageUrl, generationSettings)) {
      setPieces((current) => applyPuzzleSessionSnapshot(current, resolvedSnapshot));
      const restoredPlacements = createRestoredPlacementEffects(resolvedSnapshot);
      if (restoredPlacements.length) {
        setRecentPlacements(restoredPlacements);
      }
    }
    setIsHydrated(true);
  }, [
    enabled,
    generationSettings.curvature,
    generationSettings.pieceRotation,
    generationSettings.pieceCount,
    generationSettings.tabSize,
    hydrationEnabled,
    imageUrl,
    sessionId,
    setPieces,
    setRecentPlacements,
    snapshot,
    snapshotStore,
    pieces.length,
  ]);

  useEffect(() => {
    if (!enabled || !sessionId) {
      transportRef.current?.close?.();
      transportRef.current = null;
      return undefined;
    }

    const nextTransport = transport ?? createBroadcastPuzzleTransport(sessionId);
    transportRef.current = nextTransport;

    const unsubscribe = nextTransport?.subscribe?.((payload) => {
      const event = payload?.event;
      const source = payload?.source ?? "live";
      if (!event) {
        return;
      }

      if (event.playerId === playerId && source === "live") {
        return;
      }

      if (event.type === "piece.reserve") {
        setReservationsByPieceId((current) => ({
          ...current,
          [event.pieceId]: {
            pieceId: event.pieceId,
            playerId: event.playerId,
            playerName: event.playerName,
            expiresAt: event.expiresAt,
          },
        }));
        return;
      }

      if (event.type === "piece.release") {
        setReservationsByPieceId((current) => {
          const existing = current[event.pieceId];
          if (!existing || existing.playerId !== event.playerId) {
            return current;
          }

          return {
            ...current,
            [event.pieceId]: {
              ...existing,
              expiresAt: Date.now() + RELEASE_VISIBILITY_HOLD_MS,
            },
          };
        });
        return;
      }

      if (event.type === "piece.place") {
        setReservationsByPieceId((current) => {
          if (!current[event.pieceId]) {
            return current;
          }

          const next = { ...current };
          delete next[event.pieceId];
          return next;
        });
        setPieces((current) => applyRemotePlacementToPieces(current, event));
        setRecentPlacements((current) => [
          ...current.filter((entry) => entry.pieceId !== event.pieceId),
          createPlacementBadgePayload(event),
        ]);
      }
    });

    return () => {
      unsubscribe?.();
      if (!transport) {
        nextTransport?.close?.();
      }
      if (transportRef.current === nextTransport) {
        transportRef.current = null;
      }
    };
  }, [enabled, playerId, sessionId, setPieces, setRecentPlacements, transport]);

  useEffect(() => {
    if (!enabled || !sessionId || !imageUrl || !isHydrated || !snapshotStore?.save) {
      return;
    }

    snapshotStore.save(
      sessionId,
      createPuzzleSessionSnapshot({
        sessionId,
        imageUrl,
        generationSettings,
        pieces,
      }),
    );
  }, [enabled, generationSettings, imageUrl, isHydrated, pieces, sessionId, snapshotStore]);

  const cancelPendingReserve = () => {
    if (reserveTimerRef.current) {
      window.clearTimeout(reserveTimerRef.current);
      reserveTimerRef.current = null;
    }
  };

  const beginLocalDrag = (pieceId) => {
    const transport = transportRef.current;
    if (!enabled || !transport) {
      return;
    }

    cancelPendingReserve();
    reserveTimerRef.current = window.setTimeout(() => {
      reserveTimerRef.current = null;
      transport.sendEvent({
        id: createPuzzleSessionEventId(),
        type: "piece.reserve",
        sessionId,
        pieceId,
        playerId,
        playerName,
        startedAt: Date.now(),
        expiresAt: Date.now() + RESERVATION_TTL_MS,
      });
      activeReservationRef.current = { pieceId };
    }, RESERVE_BROADCAST_DELAY_MS);
  };

  const finishLocalDrag = ({ pieceId, placementEvent }) => {
    const transport = transportRef.current;
    if (!enabled || !transport) {
      return;
    }

    cancelPendingReserve();

    const activeReservation = activeReservationRef.current;
    const hadActiveReservation = activeReservation?.pieceId === pieceId;

    if (placementEvent) {
      transport.sendEvent({
        id: createPuzzleSessionEventId(),
        type: "piece.place",
        sessionId,
        pieceId,
        playerId,
        playerName,
        placedAt: placementEvent.time,
      });
      activeReservationRef.current = null;
      return;
    }

    if (hadActiveReservation) {
      transport.sendEvent({
        id: createPuzzleSessionEventId(),
        type: "piece.release",
        sessionId,
        pieceId,
        playerId,
        releasedAt: Date.now(),
      });
      activeReservationRef.current = null;
    }
  };

  const canDragPiece = (pieceId) => {
    const reservation = reservationsByPieceId[pieceId];
    return !isReservationActive(reservation) || reservation.playerId === playerId;
  };

  useEffect(() => () => cancelPendingReserve(), []);

  return {
    reservationsByPieceId,
    beginLocalDrag,
    finishLocalDrag,
    canDragPiece,
  };
}
