import React from "react";
import {
  MAX_CURVATURE,
  MAX_TAB_SIZE,
  MAX_TRAY_GAP,
  MAX_TOUCH_DRAG_OFFSET,
  MAX_ZOOM,
  MIN_CURVATURE,
  MIN_TAB_SIZE,
  MIN_TRAY_GAP,
  MIN_TOUCH_DRAG_OFFSET,
  MIN_ZOOM,
} from "../core/constants.js";

const TITLE_SETTINGS = "Puzzle settings";
const SETTINGS_NOTE = "Tune the puzzle pace and layout for your session.";
const LABEL_REBUILD = "Rebuild";
const LABEL_PREVIEW_OPACITY = "Image preview";
const LABEL_TRAY_HEIGHT = "Tray height";
const LABEL_TRAY_GAP = "Tray spacing";
const LABEL_TOUCH_DRAG_OFFSET = "Touch offset";
const LABEL_TAB_SIZE = "Tab size";
const LABEL_CURVATURE = "Curvature";
const LABEL_PIECE_ROTATION = "Rotation";
const LABEL_ZOOM = "Board zoom";

export function PuzzleSettingsPopover({
  image,
  generationSettings,
  setGenerationSettings,
  viewSettings,
  setViewSettings,
  zoom,
  setZoom,
  onClose,
  onFitBoard,
  onTogglePreview,
  onRebuildPuzzle,
}) {
  return (
    <>
      <button type="button" className="puzzle-settings-overlay" onClick={onClose} aria-label="Close settings" />
      <div className="puzzle-settings-popover">
        <div className="puzzle-settings-header">
          <div>
            <h3>{TITLE_SETTINGS}</h3>
            <p className="puzzle-settings-note">{SETTINGS_NOTE}</p>
          </div>
          <button type="button" className="puzzle-settings-close" onClick={onClose} aria-label="Close settings">
            &times;
          </button>
        </div>

        <div className="puzzle-inline-actions puzzle-settings-actions">
          <button type="button" className="puzzle-chip-button" onClick={onFitBoard}>
            Fit
          </button>
          <button type="button" className="puzzle-chip-button" onClick={onTogglePreview}>
            Preview
          </button>
          <button type="button" className="puzzle-chip-button" onClick={onRebuildPuzzle}>
            {LABEL_REBUILD}
          </button>
        </div>

        <div className="puzzle-settings-controls">
          <div className="puzzle-field">
            <label htmlFor="puzzle-settings-preview">{`${LABEL_PREVIEW_OPACITY}: ${(viewSettings.previewOpacity * 100).toFixed(0)}%`}</label>
            <input
              id="puzzle-settings-preview"
              type="range"
              min="0"
              max="0.5"
              step="0.05"
              value={viewSettings.previewOpacity}
              onChange={(event) =>
                setViewSettings((current) => ({ ...current, previewOpacity: Number(event.target.value) }))
              }
            />
          </div>

          <div className="puzzle-field">
            <label htmlFor="puzzle-settings-tray">{`${LABEL_TRAY_HEIGHT}: ${(viewSettings.trayHeight * 100).toFixed(0)}%`}</label>
            <input
              id="puzzle-settings-tray"
              type="range"
              min="0.24"
              max="0.4"
              step="0.01"
              value={viewSettings.trayHeight}
              onChange={(event) =>
                setViewSettings((current) => ({ ...current, trayHeight: Number(event.target.value) }))
              }
            />
          </div>

          <div className="puzzle-field">
            <label htmlFor="puzzle-settings-tray-gap">{`${LABEL_TRAY_GAP}: ${viewSettings.trayGap.toFixed(0)}%`}</label>
            <input
              id="puzzle-settings-tray-gap"
              type="range"
              min={MIN_TRAY_GAP}
              max={MAX_TRAY_GAP}
              step="1"
              value={viewSettings.trayGap}
              onChange={(event) =>
                setViewSettings((current) => ({ ...current, trayGap: Number(event.target.value) }))
              }
            />
          </div>

          <div className="puzzle-field">
            <label htmlFor="puzzle-settings-touch-drag-offset">{`${LABEL_TOUCH_DRAG_OFFSET}: ${viewSettings.touchDragOffset.toFixed(0)}`}</label>
            <input
              id="puzzle-settings-touch-drag-offset"
              type="range"
              min={MIN_TOUCH_DRAG_OFFSET}
              max={MAX_TOUCH_DRAG_OFFSET}
              step="1"
              value={viewSettings.touchDragOffset}
              onChange={(event) =>
                setViewSettings((current) => ({ ...current, touchDragOffset: Number(event.target.value) }))
              }
            />
          </div>

          <div className="puzzle-field">
            <label htmlFor="puzzle-settings-tab-size">{`${LABEL_TAB_SIZE}: ${generationSettings.tabSize.toFixed(0)}`}</label>
            <input
              id="puzzle-settings-tab-size"
              type="range"
              min={MIN_TAB_SIZE}
              max={MAX_TAB_SIZE}
              step="1"
              value={generationSettings.tabSize}
              onChange={(event) =>
                setGenerationSettings((current) => ({ ...current, tabSize: Number(event.target.value) }))
              }
            />
          </div>

          <div className="puzzle-field">
            <label htmlFor="puzzle-settings-curvature">{`${LABEL_CURVATURE}: ${generationSettings.curvature.toFixed(1)}`}</label>
            <input
              id="puzzle-settings-curvature"
              type="range"
              min={MIN_CURVATURE}
              max={MAX_CURVATURE}
              step="0.1"
              value={generationSettings.curvature}
              onChange={(event) =>
                setGenerationSettings((current) => ({ ...current, curvature: Number(event.target.value) }))
              }
            />
          </div>

          <div className="puzzle-field puzzle-toggle-field">
            <label className="puzzle-toggle-label" htmlFor="puzzle-settings-piece-rotation">
              <input
                id="puzzle-settings-piece-rotation"
                className="puzzle-toggle-input"
                type="checkbox"
                checked={Boolean(generationSettings.pieceRotation)}
                onChange={(event) =>
                  setGenerationSettings((current) => ({ ...current, pieceRotation: event.target.checked }))
                }
              />
              <span>{LABEL_PIECE_ROTATION}</span>
            </label>
          </div>

          <div className="puzzle-field">
            <label htmlFor="puzzle-settings-zoom">{`${LABEL_ZOOM}: ${(zoom * 100).toFixed(0)}%`}</label>
            <input
              id="puzzle-settings-zoom"
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step="0.05"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
          </div>
        </div>

        {image ? (
          <div className="puzzle-settings-preview-wrap">
            <img className="puzzle-settings-preview" src={image.src} alt="Puzzle preview" />
          </div>
        ) : null}
      </div>
    </>
  );
}

export function PuzzlePreviewOverlay({ image, onClose }) {
  return (
    <>
      <button type="button" className="puzzle-settings-overlay" onClick={onClose} aria-label="Close preview" />
      <div className="puzzle-preview-overlay">
        <img src={image.src} alt="Full preview" />
      </div>
    </>
  );
}
