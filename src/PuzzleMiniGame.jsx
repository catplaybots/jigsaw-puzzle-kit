import React, { useEffect } from "react";
import { createBrowserImageAdapter } from "./adapters/browserImageAdapter.js";
import { PUZZLE_RUNTIME_STATUS } from "./core/puzzleRuntimeStatus.js";
import { usePuzzleController } from "./hooks/usePuzzleController.js";
import { resolvePuzzleMode } from "./modes/resolvePuzzleMode.js";
import { PuzzleAutoloadScreen } from "./react/PuzzleAutoloadScreen.jsx";
import { PuzzleGameplaySurface } from "./react/PuzzleGameplaySurface.jsx";
import { PuzzleLauncherSurface } from "./react/PuzzleLauncherSurface.jsx";

export function PuzzleMiniGame({
  initialImageUrl = "",
  initialSettings = {},
  playerId = "local-player",
  playerName = "You",
  sessionConfig = null,
  autoStart = false,
  onClose,
  resolveImageUrl,
  imageAdapter,
  eventSink,
  modeId,
  mode,
  onStatusChange,
}) {
  const resolvedMode = resolvePuzzleMode(mode ?? modeId);
  const controller = usePuzzleController({
    initialImageUrl,
    initialSettings,
    playerId,
    playerName,
    imageAdapter: imageAdapter ?? createBrowserImageAdapter({ resolveImageUrl }),
    eventSink,
    sessionConfig,
    autoStart,
    mode: resolvedMode,
  });

  useEffect(() => {
    onStatusChange?.({
      status: controller.runtime.status,
      error: controller.runtime.error,
    });
  }, [controller.runtime.error, controller.runtime.status, onStatusChange]);

  if (controller.runtime.status !== PUZZLE_RUNTIME_STATUS.Playing) {
    if (controller.runtime.status === PUZZLE_RUNTIME_STATUS.AutoLoading) {
      return <PuzzleAutoloadScreen />;
    }

    return <PuzzleLauncherSurface controller={controller} onClose={onClose} />;
  }

  return <PuzzleGameplaySurface controller={controller} onClose={onClose} />;
}
