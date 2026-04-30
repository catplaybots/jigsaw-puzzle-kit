import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MAX_ZOOM, MIN_ZOOM } from "../core/constants.js";
import { clamp, computeTrayZoom, computeFitZoom } from "../core/puzzleMath.js";
import {
  bindViewportGestureHandlers,
  bindViewportKeyboardHandlers,
  createIdlePanState,
  createIdleTouchState,
  resolveZoomValue,
} from "./puzzleViewportBindings.js";

export function usePuzzleViewport(model, trayHeight, interactionLockRef = null) {
  const boardViewportRef = useRef(null);
  const boardStageRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [fitZoom, setFitZoom] = useState(1);
  const [trayZoom, setTrayZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const zoomRef = useRef(1);
  const fitZoomRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const modelRef = useRef(null);
  const hoverPointRef = useRef(null);
  const settlePointRef = useRef(null);
  const settleTimerRef = useRef(0);
  const panFrameRef = useRef(0);
  const pendingPanOffsetRef = useRef(null);
  const panStateRef = useRef(createIdlePanState());
  const touchStateRef = useRef(createIdleTouchState());

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    fitZoomRef.current = fitZoom;
  }, [fitZoom]);

  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  const syncStageTransform = (nextOffset = offsetRef.current, nextZoom = zoomRef.current) => {
    const stage = boardStageRef.current;
    if (!stage) {
      return;
    }

    stage.style.transform = `translate3d(${nextOffset.x}px, ${nextOffset.y}px, 0) scale(${nextZoom})`;
  };

  useLayoutEffect(() => {
    syncStageTransform(offset, zoom);
  }, [offset, zoom]);

  const resolveFitZoom = () => {
    const viewport = boardViewportRef.current;
    if (!viewport || !model) {
      return computeFitZoom(model, trayHeight);
    }

    const nextFitZoom = Math.min(
      viewport.clientWidth / model.imageWidth,
      viewport.clientHeight / model.imageHeight,
    ) * 0.99;

    return clamp(Number.isFinite(nextFitZoom) ? nextFitZoom : 1, MIN_ZOOM, MAX_ZOOM);
  };

  const clampZoom = (nextZoom, options = {}) => {
    const minZoom = Math.max(MIN_ZOOM, fitZoomRef.current * 0.5);
    const boundedZoom = clamp(nextZoom, minZoom, MAX_ZOOM);

    if (!options.snapToFit) {
      return boundedZoom;
    }

    const snapThreshold = Math.max(0.035, fitZoomRef.current * 0.06);
    return Math.abs(boundedZoom - fitZoomRef.current) <= snapThreshold ? fitZoomRef.current : boundedZoom;
  };

  const syncTrayZoom = (targetZoom) => {
    setTrayZoom(computeTrayZoom(model, targetZoom));
  };

  const scheduleTraySync = (point = settlePointRef.current) => {
    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current);
    }

    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = 0;
      const viewport = boardViewportRef.current;
      const targetPoint =
        point ??
        (viewport
          ? {
              x: viewport.clientWidth / 2,
              y: viewport.clientHeight / 2,
            }
          : { x: 0, y: 0 });

      setZoomAroundPoint(zoomRef.current, targetPoint, targetPoint, { snapToFit: true, syncTray: true });
    }, 96);
  };

  const centerBoard = (nextZoom = zoomRef.current) => {
    const viewport = boardViewportRef.current;
    if (!viewport || !model) {
      return;
    }

    const nextOffset = {
      x: (viewport.clientWidth - model.imageWidth * nextZoom) / 2,
      y: (viewport.clientHeight - model.imageHeight * nextZoom) / 2,
    };

    setOffset(nextOffset);
  };

  const applyTransform = (nextOffset, nextZoom, options = {}) => {
    offsetRef.current = nextOffset;
    zoomRef.current = nextZoom;
    syncStageTransform(nextOffset, nextZoom);
    setOffset(nextOffset);
    setZoom(nextZoom);

    if (options.syncTray !== false) {
      syncTrayZoom(nextZoom);
    }
  };

  const setZoomAroundPoint = (nextZoom, previousPoint, nextPoint = previousPoint, options = {}) => {
    if (!model) {
      return zoomRef.current;
    }

    const currentZoom = zoomRef.current;
    const currentOffset = offsetRef.current;
    const targetZoom = clampZoom(nextZoom, options);

    if (Math.abs(targetZoom - currentZoom) < 0.0001) {
      if (options.syncTray !== false) {
        syncTrayZoom(currentZoom);
      }

      if (
        Math.abs(nextPoint.x - previousPoint.x) > 0.01 ||
        Math.abs(nextPoint.y - previousPoint.y) > 0.01
      ) {
        applyTransform(
          {
            x: currentOffset.x + (nextPoint.x - previousPoint.x),
            y: currentOffset.y + (nextPoint.y - previousPoint.y),
          },
          currentZoom,
          options,
        );
      }

      return currentZoom;
    }

    const contentX = (previousPoint.x - currentOffset.x) / currentZoom;
    const contentY = (previousPoint.y - currentOffset.y) / currentZoom;
    const nextOffsetValue = {
      x: nextPoint.x - contentX * targetZoom,
      y: nextPoint.y - contentY * targetZoom,
    };

    applyTransform(nextOffsetValue, targetZoom, options);
    return targetZoom;
  };

  const setZoomValue = (valueOrUpdater, options = {}) => {
    const currentZoom = zoomRef.current;
    const requestedZoom = resolveZoomValue(valueOrUpdater, currentZoom);
    const viewport = boardViewportRef.current;

    if (!viewport || !model) {
      const targetZoom = clampZoom(requestedZoom, options);
      setZoom(targetZoom);
      if (options.syncTray !== false) {
        syncTrayZoom(targetZoom);
      }
      return targetZoom;
    }

    const centerPoint = {
      x: viewport.clientWidth / 2,
      y: viewport.clientHeight / 2,
    };

    return setZoomAroundPoint(requestedZoom, centerPoint, centerPoint, options);
  };

  const fitBoard = () => {
    if (!model) {
      return;
    }

    const nextFitZoom = resolveFitZoom();
    setFitZoom(nextFitZoom);
    fitZoomRef.current = nextFitZoom;
    setZoom(nextFitZoom);
    syncTrayZoom(nextFitZoom);
    centerBoard(nextFitZoom);
  };

  const zoomByStep = (delta) => setZoomValue((current) => current + delta, { snapToFit: true, syncTray: true });

  useLayoutEffect(() => {
    if (!model) {
      modelRef.current = null;
      return undefined;
    }

    const syncViewportBounds = ({ resetToFit } = {}) => {
      const nextFitZoom = resolveFitZoom();
      setFitZoom(nextFitZoom);
      fitZoomRef.current = nextFitZoom;

      if (resetToFit || modelRef.current !== model) {
        modelRef.current = model;
        setZoom(nextFitZoom);
        syncTrayZoom(nextFitZoom);
        centerBoard(nextFitZoom);
        return;
      }

      const nextMinZoom = Math.max(MIN_ZOOM, nextFitZoom * 0.5);
      const nextZoom = clamp(zoomRef.current, nextMinZoom, MAX_ZOOM);

      if (Math.abs(nextZoom - zoomRef.current) > 0.0001) {
        setZoomValue(nextZoom, { snapToFit: false, syncTray: true });
        return;
      }

      syncTrayZoom(zoomRef.current);
    };

    syncViewportBounds({ resetToFit: true });

    const handleResize = () => syncViewportBounds({ resetToFit: false });
    const visualViewport = window.visualViewport;

    window.addEventListener("resize", handleResize);
    visualViewport?.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      visualViewport?.removeEventListener("resize", handleResize);
    };
  }, [model, trayHeight]);

  useEffect(() => {
    const viewport = boardViewportRef.current;
    if (!viewport || !model) {
      return undefined;
    }

    return bindViewportGestureHandlers({
      viewport,
      interactionLockRef,
      isSpacePressed,
      zoomRef,
      offsetRef,
      hoverPointRef,
      settlePointRef,
      panStateRef,
      touchStateRef,
      panFrameRef,
      pendingPanOffsetRef,
      setIsPanning,
      setOffset,
      syncStageTransform,
      setZoomAroundPoint,
      scheduleTraySync,
    });
  }, [interactionLockRef, isSpacePressed, model]);

  useEffect(() => {
    return bindViewportKeyboardHandlers({
      boardViewportRef,
      hoverPointRef,
      settlePointRef,
      panStateRef,
      zoomRef,
      setIsSpacePressed,
      setIsPanning,
      setZoomAroundPoint,
    });
  }, [model]);

  useEffect(() => () => {
    if (panFrameRef.current) {
      window.cancelAnimationFrame(panFrameRef.current);
    }
    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current);
    }
  }, []);

  return {
    boardViewportRef,
    boardStageRef,
    zoom,
    fitZoom,
    trayZoom,
    offset,
    isPanning,
    isSpacePressed,
    setZoom: setZoomValue,
    zoomByStep,
    centerBoard,
    fitBoard,
    clampZoom,
  };
}
