import React from "react";
import { PuzzleLauncher } from "../ui/PuzzleLauncher.jsx";

export function PuzzleLauncherSurface({
  controller,
  onClose,
}) {
  return (
    <PuzzleLauncher
      sourceUrl={controller.runtime.sourceUrl}
      setSourceUrl={controller.runtime.setSourceUrl}
      generationSettings={controller.runtime.generationSettings}
      setGenerationSettings={controller.runtime.setGenerationSettings}
      viewSettings={controller.runtime.viewSettings}
      setViewSettings={controller.runtime.setViewSettings}
      onStart={controller.actions.launchPuzzle}
      onClose={onClose}
      loading={controller.runtime.loading}
      error={controller.runtime.error}
      selectedFile={controller.runtime.selectedFile}
      setSelectedFile={controller.runtime.setSelectedFile}
    />
  );
}
