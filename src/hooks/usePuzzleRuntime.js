import { useState } from "react";
import { emitPuzzleEvent, PuzzleEventType } from "../core/puzzleEvents.js";
import { usePuzzleLauncher } from "./usePuzzleLauncher.js";

export function usePuzzleRuntime({
  initialImageUrl,
  initialSettings,
  imageAdapter,
  eventSink,
  autoStart,
  mode,
}) {
  const [settingsOpen, setSettingsOpenState] = useState(false);
  const [previewOpen, setPreviewOpenState] = useState(false);
  const launcher = usePuzzleLauncher({
    initialImageUrl,
    initialSettings,
    imageAdapter,
    eventSink,
    autoStart,
    mode,
  });

  const setSettingsOpen = (nextValue) => {
    setSettingsOpenState((current) => {
      const resolved = typeof nextValue === "function" ? nextValue(current) : nextValue;
      emitPuzzleEvent(eventSink, resolved ? PuzzleEventType.SettingsOpened : PuzzleEventType.SettingsClosed);
      return resolved;
    });
  };

  const setPreviewOpen = (nextValue) => {
    setPreviewOpenState((current) => {
      const resolved = typeof nextValue === "function" ? nextValue(current) : nextValue;
      emitPuzzleEvent(eventSink, resolved ? PuzzleEventType.PreviewOpened : PuzzleEventType.PreviewClosed);
      return resolved;
    });
  };

  return {
    ...launcher,
    settingsOpen,
    setSettingsOpen,
    previewOpen,
    setPreviewOpen,
  };
}
