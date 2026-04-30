import { useEffect, useRef } from "react";
import { resolvePuzzleMode } from "../modes/resolvePuzzleMode.js";
import { emitPuzzleEvent, PuzzleEventType } from "../core/puzzleEvents.js";
import { usePuzzleDrag } from "./usePuzzleDrag.js";
import { usePuzzleIntroState } from "./usePuzzleIntroState.js";
import { usePuzzleLaunchAnimation } from "./usePuzzleLaunchAnimation.js";
import { usePuzzleSession } from "./usePuzzleSession.js";
import { useRecentPlacements } from "./useRecentPlacements.js";
import { usePuzzleRuntime } from "./usePuzzleRuntime.js";
import { usePuzzleTrayLayout } from "./usePuzzleTrayLayout.js";
import { usePuzzleTrayViewport } from "./usePuzzleTrayViewport.js";
import { usePuzzleTray } from "./usePuzzleTray.js";
import { usePuzzleViewport } from "./usePuzzleViewport.js";

function deriveStaticTraySlots(pieces) {
  return pieces.map((piece) => ({
    piece,
    reservation: null,
    isGhost: false,
    isInteractive: false,
  }));
}

export function usePuzzleController({
  initialImageUrl,
  initialSettings,
  playerId,
  playerName,
  imageAdapter,
  eventSink,
  sessionConfig,
  autoStart,
  mode,
}) {
  const puzzleMode = resolvePuzzleMode(mode);
  const runtime = usePuzzleRuntime({
    initialImageUrl,
    initialSettings,
    imageAdapter,
    eventSink,
    autoStart,
    mode: puzzleMode,
  });
  const interactionLockRef = useRef({
    pieceDragging: false,
  });
  const viewport = usePuzzleViewport(runtime.model, runtime.viewSettings.trayHeight, interactionLockRef);
  const recentPlacements = useRecentPlacements();
  const activeGenerationSettings = runtime.activeGenerationSettings ?? runtime.generationSettings;
  const introAnimationKey = runtime.model
    ? `${runtime.sourceUrl.trim()}|${activeGenerationSettings.pieceCount}|${activeGenerationSettings.tabSize}|${activeGenerationSettings.curvature}|${activeGenerationSettings.pieceRotation ? 1 : 0}`
    : "";
  const shouldRunIntroAnimation = puzzleMode.session.shouldRunIntro({
    model: runtime.model,
    image: runtime.image,
    sessionConfig,
  });
  const {
    introState,
    isTerminal: isIntroTerminal,
    markReady: markIntroReady,
    markCompleted: markIntroCompleted,
  } = usePuzzleIntroState({
    animationKey: shouldRunIntroAnimation ? introAnimationKey : "",
    enabled: shouldRunIntroAnimation,
  });
  const trayViewport = usePuzzleTrayViewport();

  const introTraySlots = runtime.model ? deriveStaticTraySlots(runtime.model.pieces) : [];
  const introTrayLayout = usePuzzleTrayLayout(
    introTraySlots,
    viewport.trayZoom,
    runtime.viewSettings.trayGap,
    trayViewport.viewportWidth,
  );
  const launchAnimation = usePuzzleLaunchAnimation({
    animationKey: shouldRunIntroAnimation ? introAnimationKey : "",
    enabled: introState.status === "pending" || introState.status === "running",
    model: runtime.model,
    pieces: runtime.model?.pieces ?? runtime.pieces,
    play: introState.status === "running",
    zoom: viewport.zoom,
    boardStageRef: viewport.boardStageRef,
    trayLayoutReady: trayViewport.ready,
    trayLayout: introTrayLayout,
    trayViewportRef: trayViewport.trayViewportElementRef,
    variant: puzzleMode.presentation.intro.variant,
    durationMs: puzzleMode.presentation.intro.durationMs,
  });

  useEffect(() => {
    if (introState.status === "pending" && launchAnimation.isReady) {
      markIntroReady();
    }
  }, [introState.status, launchAnimation.isReady, markIntroReady]);

  useEffect(() => {
    if (introState.status === "running") {
      markIntroCompleted(launchAnimation.completedKey);
    }
  }, [introState.status, launchAnimation.completedKey, markIntroCompleted]);

  const hydrationEnabled = !sessionConfig?.sessionId || isIntroTerminal;
  const session = usePuzzleSession({
    enabled: Boolean(sessionConfig?.sessionId && runtime.sourceUrl && !runtime.selectedFile),
    hydrationEnabled,
    sessionId: sessionConfig?.sessionId ?? "",
    playerId,
    playerName,
    imageUrl: runtime.sourceUrl.trim(),
    generationSettings: activeGenerationSettings,
    pieces: runtime.pieces,
    setPieces: runtime.setPieces,
    setRecentPlacements: recentPlacements.setRecentPlacements,
    transport: sessionConfig?.transport,
    snapshot: sessionConfig?.snapshot ?? null,
    snapshotStore: sessionConfig?.snapshotStore ?? null,
  });
  const drag = usePuzzleDrag({
    boardViewportRef: viewport.boardViewportRef,
    canDragPiece: session.canDragPiece,
    interactionLockRef,
    model: runtime.model,
    onDragEnd: session.finishLocalDrag,
    onDragStart: session.beginLocalDrag,
    offset: viewport.offset,
    playerName,
    pieces: runtime.pieces,
    setPieces: runtime.setPieces,
    touchDragOffset: runtime.viewSettings.touchDragOffset,
    zoom: viewport.zoom,
    setRecentPlacements: recentPlacements.setRecentPlacements,
    eventSink,
  });
  const activeTray = usePuzzleTray(
    runtime.pieces,
    drag.dragging?.pieceId ?? null,
    session.reservationsByPieceId,
    introAnimationKey,
  );
  const activeTrayLayout = usePuzzleTrayLayout(
    activeTray.traySlots,
    viewport.trayZoom,
    runtime.viewSettings.trayGap,
    trayViewport.viewportWidth,
  );

  const view = runtime.model && runtime.image
    ? puzzleMode.view.deriveView(runtime.model, runtime.pieces, activeTray.traySlots, viewport.trayZoom)
    : null;

  const actions = {
    launchPuzzle: async () => {
      const result = await runtime.launchPuzzle();
      if (result) {
        runtime.setPreviewOpen(false);
        runtime.setSettingsOpen(false);
      }
      return result;
    },
    rebuildPuzzle: (nextGenerationSettings) => runtime.rebuildPuzzle(nextGenerationSettings),
    toggleSettings: () => runtime.setSettingsOpen((current) => !current),
    openPreview: () => runtime.setPreviewOpen(true),
    closePreview: () => runtime.setPreviewOpen(false),
    closeSettings: () => runtime.setSettingsOpen(false),
    fitBoard: viewport.fitBoard,
    zoomIn: () => {
      const next = viewport.zoomByStep(0.1);
      emitPuzzleEvent(eventSink, PuzzleEventType.ZoomChanged, { zoom: next });
    },
    zoomOut: () => {
      const next = viewport.zoomByStep(-0.1);
      emitPuzzleEvent(eventSink, PuzzleEventType.ZoomChanged, { zoom: next });
    },
    setZoom: (valueOrUpdater) => {
      const next = viewport.setZoom(valueOrUpdater, { snapToFit: true });
      emitPuzzleEvent(eventSink, PuzzleEventType.ZoomChanged, { zoom: next });
    },
    startDragging: drag.startDragging,
  };

  return {
    runtime,
    mode: puzzleMode,
    activeGenerationSettings,
    viewport,
    introState,
    recentPlacements,
    drag,
    session,
    tray: activeTray,
    trayLayout: {
      trayViewportRef: trayViewport.trayViewportRef,
      trayLayout: activeTrayLayout,
      ready: trayViewport.ready,
    },
    launchAnimation,
    view,
    actions,
  };
}
