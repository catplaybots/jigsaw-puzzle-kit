export function createIdlePanState() {
  return {
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
  };
}

export function createIdleTouchState() {
  return {
    isPinching: false,
    lastDistance: 0,
    lastCenter: { x: 0, y: 0 },
  };
}

export function getTouchDistance(touches) {
  return Math.hypot(
    touches[0].clientX - touches[1].clientX,
    touches[0].clientY - touches[1].clientY,
  );
}

export function getTouchCenter(touches) {
  return {
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2,
  };
}

export function resolveZoomValue(valueOrUpdater, currentZoom) {
  return typeof valueOrUpdater === "function" ? valueOrUpdater(currentZoom) : valueOrUpdater;
}

function getViewportPoint(viewport, clientX, clientY) {
  const rect = viewport.getBoundingClientRect();
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

function getViewportCenter(viewport) {
  return viewport
    ? {
        x: viewport.clientWidth / 2,
        y: viewport.clientHeight / 2,
      }
    : { x: 0, y: 0 };
}

export function bindViewportGestureHandlers({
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
}) {
  const handleTouchStart = (event) => {
    if (interactionLockRef?.current?.pieceDragging) {
      touchStateRef.current.isPinching = false;
      if (event.cancelable) {
        event.preventDefault();
      }
      return;
    }

    if (event.touches.length !== 2) {
      return;
    }

    touchStateRef.current.isPinching = true;
    touchStateRef.current.lastDistance = getTouchDistance(event.touches);
    touchStateRef.current.lastCenter = getTouchCenter(event.touches);
  };

  const handleTouchMove = (event) => {
    if (interactionLockRef?.current?.pieceDragging) {
      touchStateRef.current.isPinching = false;
      if (event.cancelable) {
        event.preventDefault();
      }
      return;
    }

    if (!touchStateRef.current.isPinching || event.touches.length !== 2) {
      return;
    }

    if (event.cancelable) {
      event.preventDefault();
    }

    const currentDistance = getTouchDistance(event.touches);
    const currentCenter = getTouchCenter(event.touches);
    const scaleRatio = currentDistance / touchStateRef.current.lastDistance;
    const rect = viewport.getBoundingClientRect();
    const previousPoint = {
      x: touchStateRef.current.lastCenter.x - rect.left,
      y: touchStateRef.current.lastCenter.y - rect.top,
    };
    const nextPoint = {
      x: currentCenter.x - rect.left,
      y: currentCenter.y - rect.top,
    };
    settlePointRef.current = nextPoint;

    setZoomAroundPoint(zoomRef.current * scaleRatio, previousPoint, nextPoint, { syncTray: false });

    touchStateRef.current.lastDistance = currentDistance;
    touchStateRef.current.lastCenter = currentCenter;
  };

  const handleTouchEnd = (event) => {
    if (!touchStateRef.current.isPinching) {
      return;
    }

    if (event.touches.length < 2) {
      touchStateRef.current.isPinching = false;
      const rect = viewport.getBoundingClientRect();
      const finalPoint = {
        x: touchStateRef.current.lastCenter.x - rect.left,
        y: touchStateRef.current.lastCenter.y - rect.top,
      };
      settlePointRef.current = finalPoint;
      setZoomAroundPoint(zoomRef.current, finalPoint, finalPoint, { snapToFit: true, syncTray: true });
    }
  };

  const handleWheel = (event) => {
    if (!event.ctrlKey) {
      return;
    }

    if (event.cancelable) {
      event.preventDefault();
    }

    const point = getViewportPoint(viewport, event.clientX, event.clientY);
    const scaleRatio = Math.exp(-event.deltaY * 0.0025);
    settlePointRef.current = point;
    setZoomAroundPoint(zoomRef.current * scaleRatio, point, point, { syncTray: false });
    scheduleTraySync(point);
  };

  const handlePointerMove = (event) => {
    hoverPointRef.current = getViewportPoint(viewport, event.clientX, event.clientY);

    if (!panStateRef.current.active || panStateRef.current.pointerId !== event.pointerId) {
      return;
    }

    const dx = event.clientX - panStateRef.current.lastX;
    const dy = event.clientY - panStateRef.current.lastY;

    panStateRef.current.lastX = event.clientX;
    panStateRef.current.lastY = event.clientY;
    pendingPanOffsetRef.current = {
      x: offsetRef.current.x + dx,
      y: offsetRef.current.y + dy,
    };
    offsetRef.current = pendingPanOffsetRef.current;

    if (!panFrameRef.current) {
      panFrameRef.current = window.requestAnimationFrame(() => {
        panFrameRef.current = 0;
        if (pendingPanOffsetRef.current) {
          syncStageTransform(pendingPanOffsetRef.current, zoomRef.current);
        }
      });
    }
  };

  const handlePointerDownCapture = (event) => {
    const isPieceTarget =
      event.target instanceof Element &&
      Boolean(event.target.closest(".puzzle-piece"));
    const shouldPan =
      event.pointerType !== "touch" &&
      (
        (event.button === 2 && !isPieceTarget) ||
        (event.button === 0 && isSpacePressed)
      );

    if (!shouldPan) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    panStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    setIsPanning(true);
  };

  const handlePointerUp = (event) => {
    if (!panStateRef.current.active || panStateRef.current.pointerId !== event.pointerId) {
      return;
    }

    panStateRef.current = createIdlePanState();
    setIsPanning(false);
    if (panFrameRef.current) {
      window.cancelAnimationFrame(panFrameRef.current);
      panFrameRef.current = 0;
    }
    if (pendingPanOffsetRef.current) {
      const settledOffset = pendingPanOffsetRef.current;
      pendingPanOffsetRef.current = null;
      setOffset(settledOffset);
    }
  };

  const handleContextMenu = (event) => {
    event.preventDefault();
  };

  viewport.addEventListener("touchstart", handleTouchStart, { passive: true });
  viewport.addEventListener("touchmove", handleTouchMove, { passive: false });
  viewport.addEventListener("touchend", handleTouchEnd, { passive: true });
  viewport.addEventListener("touchcancel", handleTouchEnd, { passive: true });
  viewport.addEventListener("wheel", handleWheel, { passive: false });
  viewport.addEventListener("pointermove", handlePointerMove, { passive: true });
  viewport.addEventListener("pointerdown", handlePointerDownCapture, true);
  viewport.addEventListener("contextmenu", handleContextMenu);
  window.addEventListener("pointerup", handlePointerUp, true);
  window.addEventListener("pointercancel", handlePointerUp, true);

  return () => {
    viewport.removeEventListener("touchstart", handleTouchStart);
    viewport.removeEventListener("touchmove", handleTouchMove);
    viewport.removeEventListener("touchend", handleTouchEnd);
    viewport.removeEventListener("touchcancel", handleTouchEnd);
    viewport.removeEventListener("wheel", handleWheel);
    viewport.removeEventListener("pointermove", handlePointerMove);
    viewport.removeEventListener("pointerdown", handlePointerDownCapture, true);
    viewport.removeEventListener("contextmenu", handleContextMenu);
    window.removeEventListener("pointerup", handlePointerUp, true);
    window.removeEventListener("pointercancel", handlePointerUp, true);
  };
}

export function bindViewportKeyboardHandlers({
  boardViewportRef,
  hoverPointRef,
  settlePointRef,
  panStateRef,
  zoomRef,
  setIsSpacePressed,
  setIsPanning,
  setZoomAroundPoint,
}) {
  const handleKeyDown = (event) => {
    if (event.code === "Space" && !event.repeat) {
      setIsSpacePressed(true);
    }

    if (!event.ctrlKey) {
      return;
    }

    const isZoomOut =
      event.key === "-" ||
      event.key === "_" ||
      event.code === "Minus" ||
      event.code === "NumpadSubtract";
    const isZoomIn =
      event.key === "=" ||
      event.key === "+" ||
      event.code === "Equal" ||
      event.code === "NumpadAdd";

    if (!isZoomIn && !isZoomOut) {
      return;
    }

    event.preventDefault();

    const viewport = boardViewportRef.current;
    const point = hoverPointRef.current ?? getViewportCenter(viewport);
    const delta = isZoomIn ? 0.14 : -0.14;
    settlePointRef.current = point;
    setZoomAroundPoint(zoomRef.current + delta, point, point, { snapToFit: true, syncTray: true });
  };

  const handleKeyUp = (event) => {
    if (event.code === "Space") {
      setIsSpacePressed(false);
    }
  };

  const handleWindowBlur = () => {
    setIsSpacePressed(false);
    panStateRef.current = createIdlePanState();
    setIsPanning(false);
  };

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", handleWindowBlur);

  return () => {
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
    window.removeEventListener("blur", handleWindowBlur);
  };
}
