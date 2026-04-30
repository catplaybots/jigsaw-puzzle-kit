import React from "react";

const LABEL_EXIT = "Exit";

export function PuzzleToolbar({
  pieces,
  placedCount,
  onToggleSettings,
  onTogglePreview,
  onZoomOut,
  onFitBoard,
  onZoomIn,
  onClose,
}) {
  return (
    <header className="puzzle-titlebar">
      <div className="puzzle-title-left">
        <button type="button" className="puzzle-title-button" onClick={onToggleSettings}>
          Jigsaw Puzzle
        </button>
        <button type="button" className="puzzle-chip-button" onClick={onTogglePreview}>
          Preview
        </button>
      </div>

      <div className="puzzle-title-meta">
        <span>
          {placedCount} / {pieces.length}
        </span>
        <div className="puzzle-zoom-inline">
          <button type="button" className="puzzle-chip-button" onClick={onZoomOut}>
            -
          </button>
          <button type="button" className="puzzle-chip-button" onClick={onFitBoard}>
            Fit
          </button>
          <button type="button" className="puzzle-chip-button" onClick={onZoomIn}>
            +
          </button>
        </div>
        {onClose ? (
          <button type="button" className="puzzle-close-button" onClick={onClose}>
            {LABEL_EXIT}
          </button>
        ) : null}
      </div>
    </header>
  );
}
