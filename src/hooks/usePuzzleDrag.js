import { useEffect, useRef, useState } from "react";
import { createPlacementEffectEntry } from "../core/puzzleEffects.js";
import { emitPuzzleEvent, PuzzleEventType } from "../core/puzzleEvents.js";
import {
  applyPieceRotationDelta,
  isQuickRotateGesture,
  resolveQuickRotateDelta,
  resolveTouchAssistRotateDelta,
  ROTATION_MOVE_THRESHOLD_PX,
} from "../core/puzzleRotation.js";
import { applyPieceDrop } from "../core/puzzleState.js";
import { getCanvasMetrics } from "../core/puzzleMath.js";

export function usePuzzleDrag({
  boardViewportRef,
  canDragPiece,
  interactionLockRef,
  model,
  onDragEnd,
  onDragStart,
  offset,
  playerName,
  pieces,
  setPieces,
  touchDragOffset,
  zoom,
  setRecentPlacements,
  eventSink,
}) {
  const [dragging, setDragging] = useState(null);
  const floatingLayerRef = useRef(null);
  const dragStateRef = useRef(null);
  const dragFrameRef = useRef(0);
  const dragPositionRef = useRef({ pointerX: 0, pointerY: 0 });

  const pushPlacementEffect = (placementEvent) => {
    setRecentPlacements((current) => [
      ...current.filter((entry) => entry.pieceId !== placementEvent.pieceId),
      createPlacementEffectEntry(placementEvent),
    ]);
    emitPuzzleEvent(eventSink, PuzzleEventType.PiecePlaced, placementEvent);
  };

  const rotatePieceAndMaybePlace = (pieceId, delta, options = {}) => {
    const now = options.now ?? Date.now();
    const viewport = boardViewportRef.current;
    const viewportRect = viewport?.getBoundingClientRect();
    const dragOffset = options.dragOffset ?? dragStateRef.current;
    let dropResult = null;

    setPieces((currentPieces) => {
      const rotatedPieces = currentPieces.map((piece) => {
        if (piece.id !== pieceId || piece.placed) {
          return piece;
        }

        return applyPieceRotationDelta(piece, delta, now);
      });

      if (!options.tryPlace || !viewportRect || !model || !dragOffset) {
        return rotatedPieces;
      }

      dropResult = applyPieceDrop({
        draggingPieceId: pieceId,
        event: {
          clientX: dragPositionRef.current.pointerX,
          clientY: dragPositionRef.current.pointerY,
        },
        viewportRect,
        pieces: rotatedPieces,
        model,
        playerName,
        transform: {
          x: offset.x,
          y: offset.y,
          zoom,
        },
        zoom,
        dragOffset,
        now,
      });

      return dropResult.nextPieces;
    });

    if (dropResult?.placementEvent) {
      pushPlacementEffect(dropResult.placementEvent);
    }

    return dropResult;
  };

  useEffect(() => {
    dragStateRef.current = dragging;
  }, [dragging]);

  useEffect(() => {
    if (!interactionLockRef?.current) {
      return;
    }

    interactionLockRef.current.pieceDragging = Boolean(dragging);
  }, [dragging, interactionLockRef]);

  const syncFloatingPiecePosition = () => {
    dragFrameRef.current = 0;
    const floatingLayer = floatingLayerRef.current;
    const currentDrag = dragStateRef.current;

    if (!floatingLayer || !currentDrag) {
      return;
    }

    floatingLayer.style.transform = `translate(${dragPositionRef.current.pointerX - currentDrag.offsetX}px, ${dragPositionRef.current.pointerY - currentDrag.offsetY - (currentDrag.touchOffsetY ?? 0)}px)`;
  };

  const scheduleFloatingPiecePosition = () => {
    if (dragFrameRef.current) {
      return;
    }

    dragFrameRef.current = window.requestAnimationFrame(syncFloatingPiecePosition);
  };

  useEffect(() => {
    if (!dragging || !model) {
      return undefined;
    }

    function handlePointerMove(event) {
      if (event.pointerId !== dragging.pointerId) {
        return;
      }

      dragPositionRef.current = {
        pointerX: event.clientX,
        pointerY: event.clientY,
      };

      const dx = event.clientX - dragging.startPointerX;
      const dy = event.clientY - dragging.startPointerY;
      const moved = dragging.moved || Math.hypot(dx, dy) > ROTATION_MOVE_THRESHOLD_PX;
      if (moved !== dragging.moved) {
        setDragging((current) => {
          if (!current || current.pieceId !== dragging.pieceId) {
            return current;
          }

          const nextDragging = {
            ...current,
            moved,
          };
          dragStateRef.current = nextDragging;
          return nextDragging;
        });
      }

      scheduleFloatingPiecePosition();
    }

    function handleSecondaryTouchPointerDown(event) {
      const currentDrag = dragStateRef.current;
      if (
        !currentDrag ||
        currentDrag.pointerType !== "touch" ||
        event.pointerType !== "touch" ||
        event.pointerId === currentDrag.pointerId
      ) {
        return;
      }

      const piece = pieces.find((candidate) => candidate.id === currentDrag.pieceId);
      if (!piece || piece.placed) {
        return;
      }

      if (event.cancelable) {
        event.preventDefault();
      }

      const metrics = getCanvasMetrics(
        {
          ...piece,
          safetyMarginPercent: currentDrag.renderMarginPercent ?? piece.safetyMarginPercent,
        },
        currentDrag.renderZoom,
      );
      const pieceCenterX = dragPositionRef.current.pointerX - currentDrag.offsetX + metrics.width / 2;
      const dropResult = rotatePieceAndMaybePlace(
        currentDrag.pieceId,
        resolveTouchAssistRotateDelta(event.clientX, pieceCenterX),
        {
          tryPlace: true,
          dragOffset: currentDrag,
        },
      );

      if (dropResult?.placementEvent) {
        setDragging(null);
        dragStateRef.current = null;
        onDragEnd?.({
          pieceId: currentDrag.pieceId,
          placementEvent: dropResult.placementEvent,
        });
        return;
      }

      setDragging((current) => {
        if (!current || current.pieceId !== currentDrag.pieceId) {
          return current;
        }

        const nextDragging = {
          ...current,
          rotated: true,
        };
        dragStateRef.current = nextDragging;
        return nextDragging;
      });
    }

    function handlePointerUp(event) {
      if (event.pointerId !== dragging.pointerId) {
        return;
      }

      const viewport = boardViewportRef.current;
      const viewportRect = viewport?.getBoundingClientRect();
      if (!viewport || !viewportRect) {
        setDragging(null);
        return;
      }

      if (isQuickRotateGesture(dragStateRef.current)) {
        const dropResult = rotatePieceAndMaybePlace(
          dragging.pieceId,
          resolveQuickRotateDelta(dragging.pointerType, dragging.button),
          {
            tryPlace: true,
            dragOffset: dragStateRef.current ?? dragging,
          },
        );
        setDragging(null);
        dragStateRef.current = null;
        onDragEnd?.({
          pieceId: dragging.pieceId,
          placementEvent: dropResult?.placementEvent ?? null,
        });
        return;
      }

      let dropResult = null;

      setPieces((currentPieces) => {
        dropResult = applyPieceDrop({
          draggingPieceId: dragging.pieceId,
          event,
          viewportRect,
          pieces: currentPieces,
          model,
          playerName,
          transform: {
            x: offset.x,
            y: offset.y,
            zoom,
          },
          zoom,
          dragOffset: dragging,
        });

        if (dropResult.placementEvent) {
          setRecentPlacements((current) => [
            ...current.filter((entry) => entry.pieceId !== dropResult.placementEvent.pieceId),
            createPlacementEffectEntry(dropResult.placementEvent),
          ]);
          emitPuzzleEvent(eventSink, PuzzleEventType.PiecePlaced, dropResult.placementEvent);
        }

        return dropResult.nextPieces;
      });

      setDragging(null);
      dragStateRef.current = null;
      onDragEnd?.({
        pieceId: dragging.pieceId,
        placementEvent: dropResult?.placementEvent ?? null,
      });
    }

    window.addEventListener("pointerdown", handleSecondaryTouchPointerDown, true);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointerdown", handleSecondaryTouchPointerDown, true);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [boardViewportRef, dragging, eventSink, model, offset.x, offset.y, onDragEnd, pieces, playerName, setPieces, setRecentPlacements, zoom]);

  const startDragging = (piece, event, options = {}) => {
    event.preventDefault();
    if (typeof canDragPiece === "function" && !canDragPiece(piece.id)) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    dragPositionRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
    };
    setDragging({
      pieceId: piece.id,
      pointerId: event.pointerId,
      pointerX: event.clientX,
      pointerY: event.clientY,
      startPointerX: event.clientX,
      startPointerY: event.clientY,
      offsetX,
      offsetY,
      offsetRatioX: rect.width > 0 ? offsetX / rect.width : 0.5,
      offsetRatioY: rect.height > 0 ? offsetY / rect.height : 0.5,
      renderZoom: options.renderZoom ?? zoom,
      renderMarginPercent: options.renderMarginPercent,
      pointerType: event.pointerType ?? "mouse",
      button: event.button ?? 0,
      moved: false,
      rotated: false,
      startedAt: Date.now(),
      touchOffsetY: (event.pointerType ?? "mouse") === "touch" ? Number(options.touchDragOffset ?? touchDragOffset) || 0 : 0,
    });
    onDragStart?.(piece.id);
  };

  useEffect(() => {
    if (!dragging) {
      if (dragFrameRef.current) {
        window.cancelAnimationFrame(dragFrameRef.current);
        dragFrameRef.current = 0;
      }
      return undefined;
    }

    scheduleFloatingPiecePosition();
    return undefined;
  }, [dragging]);

  useEffect(() => {
    if (!dragging || dragging.pointerType !== "touch") {
      return undefined;
    }

    const preventTouchMove = (event) => {
      if (event.cancelable) {
        event.preventDefault();
      }
    };

    document.addEventListener("touchmove", preventTouchMove, { passive: false, capture: true });
    return () => document.removeEventListener("touchmove", preventTouchMove, { capture: true });
  }, [dragging]);

  const floatingPiece = dragging ? pieces.find((piece) => piece.id === dragging.pieceId) ?? null : null;

  return {
    dragging,
    floatingPiece,
    floatingLayerRef,
    startDragging,
  };
}
