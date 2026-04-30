import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getCanvasMetrics } from "../core/puzzleMath.js";
import { DEFAULT_INTRO_ANIMATION_VARIANT, INTRO_ANIMATION_DURATION_MS, INTRO_ANIMATION_VARIANTS } from "../core/puzzleEffects.js";

const RANDOM_CASCADE_MAX_DELAY_MS = 520;

function seededRandom(value) {
  const nextValue = Math.sin(value * 12.9898) * 43758.5453;
  return nextValue - Math.floor(nextValue);
}

function buildLaunchEntry({
  variant,
  piece,
  boardStageRect,
  trayViewportRect,
  trayLayoutEntry,
  zoom,
  model,
}) {
  const boardMetrics = getCanvasMetrics(piece, zoom);
  const boardCenterX = boardStageRect.left + (model.imageWidth * zoom) / 2;
  const boardCenterY = boardStageRect.top + (model.imageHeight * zoom) / 2;
  const startX = boardStageRect.left + piece.correctX * zoom - boardMetrics.offsetX;
  const startY = boardStageRect.top + piece.correctY * zoom - boardMetrics.offsetY;
  const pieceCenterX = startX + boardMetrics.width / 2;
  const pieceCenterY = startY + boardMetrics.height / 2;
  const vectorX = pieceCenterX - boardCenterX;
  const vectorY = pieceCenterY - boardCenterY;
  const midCenterX = boardCenterX + vectorX * 1.1;
  const midCenterY = boardCenterY + vectorY * 1.1;
  const midX = variant === INTRO_ANIMATION_VARIANTS.BoardScatterFly
    ? midCenterX - boardMetrics.width / 2
    : startX;
  const midY = variant === INTRO_ANIMATION_VARIANTS.BoardScatterFly
    ? midCenterY - boardMetrics.height / 2
    : startY;
  const endX = trayViewportRect.left + trayLayoutEntry.x;
  const endY = trayViewportRect.top + trayLayoutEntry.y;
  const delayMs = variant === INTRO_ANIMATION_VARIANTS.RandomCascade
    ? Math.round(seededRandom(piece.row * model.cols + piece.col + 17) * RANDOM_CASCADE_MAX_DELAY_MS)
    : 0;

  return {
    piece,
    zoom,
    delayMs,
    startX,
    startY,
    midX,
    midY,
    endX,
    endY,
    width: boardMetrics.width,
    height: boardMetrics.height,
    startRotation: 0,
    midRotation: 0,
    endRotation: piece.rotation ?? 0,
  };
}

export function usePuzzleLaunchAnimation({
  animationKey,
  boardStageRef,
  enabled,
  model,
  pieces,
  play = false,
  trayLayoutReady,
  trayLayout,
  trayViewportRef,
  variant = DEFAULT_INTRO_ANIMATION_VARIANT,
  durationMs = INTRO_ANIMATION_DURATION_MS,
  zoom,
}) {
  const [entries, setEntries] = useState([]);
  const [phase, setPhase] = useState("idle");
  const [completedKey, setCompletedKey] = useState("");
  const lastPreparedKeyRef = useRef("");

  useEffect(() => {
    if (animationKey !== lastPreparedKeyRef.current) {
      setEntries([]);
      setPhase("idle");
      setCompletedKey("");
    }
  }, [animationKey]);

  useLayoutEffect(() => {
    if (!enabled || !animationKey || !model || !pieces.length || !trayLayoutReady) {
      return;
    }

    if (lastPreparedKeyRef.current === animationKey && entries.length === pieces.length) {
      return;
    }

    if (trayLayout.slots.length !== pieces.length) {
      return;
    }

    const boardStage = boardStageRef.current;
    const trayViewport = trayViewportRef.current;
    if (!boardStage || !trayViewport) {
      return;
    }

    const boardStageRect = boardStage.getBoundingClientRect();
    const trayViewportRect = trayViewport.getBoundingClientRect();
    const trayLayoutByPieceId = new Map(trayLayout.slots.map((slot) => [slot.piece.id, slot]));
    const nextEntries = pieces
      .map((piece) => {
        const trayLayoutEntry = trayLayoutByPieceId.get(piece.id);
        if (!trayLayoutEntry) {
          return null;
        }

        return buildLaunchEntry({
          variant,
          piece,
          zoom,
          boardStageRect,
          trayViewportRect,
          trayLayoutEntry,
          model,
        });
      })
      .filter(Boolean);

    if (nextEntries.length !== pieces.length) {
      return;
    }

    lastPreparedKeyRef.current = animationKey;
    setEntries(nextEntries);
  }, [animationKey, boardStageRef, enabled, entries.length, model, pieces, trayLayout, trayLayoutReady, trayViewportRef, variant, zoom]);

  useEffect(() => {
    if (!play || !entries.length) {
      setPhase("idle");
      return;
    }

    if (phase === "idle") {
      setPhase("setup");
    }
  }, [entries.length, phase, play]);

  useEffect(() => {
    if (!play || phase !== "running") {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setPhase("completed");
      setCompletedKey(animationKey);
    }, durationMs);

    return () => window.clearTimeout(timeout);
  }, [animationKey, durationMs, phase, play]);

  useEffect(() => {
    if (!play || phase !== "setup") {
      return undefined;
    }

    let frameId = 0;
    let nestedFrameId = 0;

    frameId = window.requestAnimationFrame(() => {
      nestedFrameId = window.requestAnimationFrame(() => {
        setPhase("running");
      });
    });

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      if (nestedFrameId) {
        window.cancelAnimationFrame(nestedFrameId);
      }
    };
  }, [phase, play]);

  return {
    entries,
    isActive: play && (phase === "setup" || phase === "running"),
    isReady: entries.length === pieces.length && entries.length > 0,
    phase,
    completedKey,
    durationMs,
    variant,
  };
}
