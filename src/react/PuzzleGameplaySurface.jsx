import React from "react";
import { PuzzleBoard } from "../ui/PuzzleBoard.jsx";
import { PuzzleLaunchOverlay } from "../ui/PuzzleLaunchOverlay.jsx";
import { PuzzleSettingsPopover, PuzzlePreviewOverlay } from "../ui/PuzzleOverlays.jsx";
import { PuzzlePieceCanvas } from "../ui/PuzzlePieceCanvas.jsx";
import { PuzzleToolbar } from "../ui/PuzzleToolbar.jsx";
import { PuzzleTray } from "../ui/PuzzleTray.jsx";

export function PuzzleGameplaySurface({
  controller,
  onClose,
}) {
  const view = controller.view ?? {
    placedCount: 0,
    traySlots: [],
    trayZoom: controller.viewport.trayZoom,
  };

  return (
    <div className="puzzle-game">
      <div
        className="puzzle-shell"
        style={{ "--tray-height": `${Math.round(controller.runtime.viewSettings.trayHeight * 100)}vh` }}
      >
        <PuzzleToolbar
          pieces={controller.runtime.pieces}
          placedCount={view.placedCount}
          onToggleSettings={controller.actions.toggleSettings}
          onTogglePreview={controller.actions.openPreview}
          onZoomOut={controller.actions.zoomOut}
          onFitBoard={controller.actions.fitBoard}
          onZoomIn={controller.actions.zoomIn}
          onClose={onClose}
        />

        <PuzzleBoard
          boardViewportRef={controller.viewport.boardViewportRef}
          boardStageRef={controller.viewport.boardStageRef}
          dragging={controller.drag.dragging}
          image={controller.runtime.image}
          isPanning={controller.viewport.isPanning}
          isSpacePressed={controller.viewport.isSpacePressed}
          model={controller.runtime.model}
          offset={controller.viewport.offset}
          pieces={controller.runtime.pieces}
          recentPlacements={controller.recentPlacements.recentPlacements}
          startDragging={controller.actions.startDragging}
          zoom={controller.viewport.zoom}
          previewOpacity={controller.runtime.viewSettings.previewOpacity}
          touchDragOffset={controller.runtime.viewSettings.touchDragOffset}
        />

        <PuzzleTray
          traySlots={view.traySlots}
          trayLayout={controller.trayLayout.trayLayout}
          trayViewportRef={controller.trayLayout.trayViewportRef}
          image={controller.runtime.image}
          startDragging={controller.actions.startDragging}
          trayZoom={view.trayZoom}
          touchDragOffset={controller.runtime.viewSettings.touchDragOffset}
          reorderTransitionMs={controller.mode.presentation.tray.reorderTransitionMs}
          hidden={controller.introState.status === "pending" || controller.introState.status === "running"}
        />

        {controller.launchAnimation.isActive ? (
          <PuzzleLaunchOverlay
            entries={controller.launchAnimation.entries}
            image={controller.runtime.image}
            durationMs={controller.launchAnimation.durationMs}
            phase={controller.launchAnimation.phase}
          />
        ) : null}

        {controller.runtime.settingsOpen ? (
          <PuzzleSettingsPopover
            image={controller.runtime.image}
            generationSettings={controller.runtime.generationSettings}
            setGenerationSettings={controller.runtime.setGenerationSettings}
            viewSettings={controller.runtime.viewSettings}
            setViewSettings={controller.runtime.setViewSettings}
            zoom={controller.viewport.zoom}
            setZoom={controller.actions.setZoom}
            onClose={controller.actions.closeSettings}
            onFitBoard={controller.actions.fitBoard}
            onTogglePreview={controller.actions.openPreview}
            onRebuildPuzzle={() => controller.actions.rebuildPuzzle(controller.runtime.generationSettings)}
          />
        ) : null}

        {controller.runtime.previewOpen ? (
          <PuzzlePreviewOverlay image={controller.runtime.image} onClose={controller.actions.closePreview} />
        ) : null}
      </div>

      {controller.drag.dragging && controller.drag.floatingPiece ? (
        <div
          className="puzzle-floating-piece"
          ref={controller.drag.floatingLayerRef}
          style={{
            transform: `translate(${controller.drag.dragging.pointerX - controller.drag.dragging.offsetX}px, ${controller.drag.dragging.pointerY - controller.drag.dragging.offsetY}px)`,
          }}
        >
          <PuzzlePieceCanvas
            piece={controller.drag.floatingPiece}
            image={controller.runtime.image}
            zoom={controller.drag.dragging.renderZoom}
            marginPercent={controller.drag.dragging.renderMarginPercent}
            className="is-dragging"
            style={{ position: "relative" }}
          />
        </div>
      ) : null}
    </div>
  );
}
