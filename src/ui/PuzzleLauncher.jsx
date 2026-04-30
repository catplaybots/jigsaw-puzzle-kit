import React, { useEffect, useRef, useState } from "react";
import {
  MAX_CURVATURE,
  MAX_TAB_SIZE,
  MAX_TRAY_GAP,
  MAX_TOUCH_DRAG_OFFSET,
  MIN_CURVATURE,
  MIN_TAB_SIZE,
  MIN_TRAY_GAP,
  MIN_TOUCH_DRAG_OFFSET,
  PIECE_COUNT_OPTIONS,
} from "../core/constants.js";

const LAUNCHER_NOTE =
  "Paste an image URL or choose a local image, then turn it into a playable jigsaw puzzle.";
const LABEL_IMAGE_URL = "Image URL";
const LABEL_LOCAL_FILE = "Or local file";
const LABEL_SOURCE_PANEL = "Image source";
const LABEL_DROP_TITLE = "Drop an image here";
const LABEL_DROP_SUBTITLE = "drag-and-drop, Ctrl+V, or file picker";
const LABEL_PICK_FILE = "Choose file";
const LABEL_CHANGE_SOURCE = "Change";
const LABEL_CLEAR_SOURCE = "\u2715";
const LABEL_PIECE_COUNT = "Piece count";
const LABEL_PIECES_SUFFIX = "pieces";
const LABEL_PREVIEW_OPACITY = "Image preview";
const LABEL_TRAY_HEIGHT = "Tray height";
const LABEL_TRAY_GAP = "Tray spacing";
const LABEL_TOUCH_DRAG_OFFSET = "Touch offset";
const LABEL_TAB_SIZE = "Tab size";
const LABEL_CURVATURE = "Curvature";
const LABEL_PIECE_ROTATION = "Rotation";
const LABEL_START = "Start puzzle";
const LABEL_LOADING = "Building puzzle...";
const LABEL_BACK = "Back";

function getDroppedImageFile(fileList) {
  return Array.from(fileList ?? []).find((file) => file.type.startsWith("image/")) ?? null;
}

export function PuzzleLauncher({
  sourceUrl,
  setSourceUrl,
  generationSettings,
  setGenerationSettings,
  viewSettings,
  setViewSettings,
  onStart,
  onClose,
  loading,
  error,
  selectedFile,
  setSelectedFile,
}) {
  const fileInputRef = useRef(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedFilePreviewUrl, setSelectedFilePreviewUrl] = useState("");
  const previewSource = selectedFilePreviewUrl || sourceUrl.trim();
  const selectedSourceLabel = selectedFile ? selectedFile.name : sourceUrl.trim();

  useEffect(() => {
    if (!selectedFile) {
      setSelectedFilePreviewUrl("");
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setSelectedFilePreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  useEffect(() => {
    const handlePaste = (event) => {
      const imageItem = Array.from(event.clipboardData?.items ?? []).find((item) => item.type.startsWith("image/"));
      const pastedImage = imageItem?.getAsFile() ?? null;

      if (!pastedImage) {
        return;
      }

      event.preventDefault();
      setSelectedFile(pastedImage);
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [setSelectedFile]);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFilesSelected = (fileList) => {
    const nextFile = getDroppedImageFile(fileList);
    if (nextFile) {
      setSelectedFile(nextFile);
    }
  };

  const clearSelectedSource = () => {
    setSelectedFile(null);
    setSourceUrl("");
  };

  return (
    <div className="puzzle-game">
      <div className="puzzle-launcher">
        <div>
          <h1>Jigsaw Puzzle</h1>
          <p className="puzzle-launcher-note">{LAUNCHER_NOTE}</p>
        </div>

        <div
          className={`puzzle-source-panel ${previewSource ? "has-preview" : ""} ${isDragActive ? "is-drag-active" : ""}`.trim()}
          style={previewSource ? { "--source-preview": `url("${previewSource}")` } : undefined}
        >
          <div className="puzzle-source-panel-backdrop" />
          <div className="puzzle-source-panel-content">
            <input
              ref={fileInputRef}
              id="puzzle-image-file"
              className="puzzle-launcher-file-input"
              type="file"
              accept="image/*"
              onChange={(event) => handleFilesSelected(event.target.files)}
            />

            {previewSource ? (
              <div className="puzzle-source-preview-card">
                <div className="puzzle-source-preview-meta">
                  <strong>{LABEL_SOURCE_PANEL}</strong>
                  <span>{selectedSourceLabel}</span>
                </div>
                <div className="puzzle-source-preview-actions">
                  <button type="button" className="puzzle-chip-button" onClick={openFilePicker}>
                    {LABEL_CHANGE_SOURCE}
                  </button>
                  <button
                    type="button"
                    className="puzzle-source-clear-button"
                    aria-label={LABEL_SOURCE_PANEL}
                    onClick={clearSelectedSource}
                  >
                    {LABEL_CLEAR_SOURCE}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="puzzle-source-panel-head">
                  <strong>{LABEL_SOURCE_PANEL}</strong>
                </div>

                <div className="puzzle-field puzzle-source-url-field">
                  <label htmlFor="puzzle-image-url">{LABEL_IMAGE_URL}</label>
                  <input
                    id="puzzle-image-url"
                    type="url"
                    placeholder="https://..."
                    value={sourceUrl}
                    onChange={(event) => setSourceUrl(event.target.value)}
                  />
                </div>

                <button
                  type="button"
                  className="puzzle-dropzone"
                  onClick={openFilePicker}
                  onDragEnter={(event) => {
                    event.preventDefault();
                    setIsDragActive(true);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "copy";
                    if (!isDragActive) {
                      setIsDragActive(true);
                    }
                  }}
                  onDragLeave={(event) => {
                    event.preventDefault();
                    if (event.currentTarget.contains(event.relatedTarget)) {
                      return;
                    }
                    setIsDragActive(false);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    setIsDragActive(false);
                    handleFilesSelected(event.dataTransfer.files);
                  }}
                >
                  <span className="puzzle-dropzone-icon" aria-hidden="true">
                    +
                  </span>
                  <span className="puzzle-dropzone-copy">
                    <strong>{LABEL_DROP_TITLE}</strong>
                    <span>{LABEL_DROP_SUBTITLE}</span>
                  </span>
                  <span className="puzzle-dropzone-action">{LABEL_PICK_FILE}</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="puzzle-launcher-grid">
          <div className="puzzle-field">
            <label htmlFor="puzzle-piece-count">{LABEL_PIECE_COUNT}</label>
            <select
              id="puzzle-piece-count"
              value={generationSettings.pieceCount}
              onChange={(event) =>
                setGenerationSettings((current) => ({ ...current, pieceCount: Number(event.target.value) }))
              }
            >
              {PIECE_COUNT_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {`${value} ${LABEL_PIECES_SUFFIX}`}
                </option>
              ))}
            </select>
          </div>

          <div className="puzzle-field">
            <label htmlFor="puzzle-preview-opacity">{LABEL_PREVIEW_OPACITY}</label>
            <input
              id="puzzle-preview-opacity"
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
            <label htmlFor="puzzle-tray-height">{LABEL_TRAY_HEIGHT}</label>
            <input
              id="puzzle-tray-height"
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
            <label htmlFor="puzzle-tray-gap">{`${LABEL_TRAY_GAP}: ${viewSettings.trayGap.toFixed(0)}%`}</label>
            <input
              id="puzzle-tray-gap"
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
            <label htmlFor="puzzle-touch-drag-offset">{`${LABEL_TOUCH_DRAG_OFFSET}: ${viewSettings.touchDragOffset.toFixed(0)}`}</label>
            <input
              id="puzzle-touch-drag-offset"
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
            <label htmlFor="puzzle-tab-size">{`${LABEL_TAB_SIZE}: ${generationSettings.tabSize.toFixed(0)}`}</label>
            <input
              id="puzzle-tab-size"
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
            <label htmlFor="puzzle-curvature">{`${LABEL_CURVATURE}: ${generationSettings.curvature.toFixed(1)}`}</label>
            <input
              id="puzzle-curvature"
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
            <label className="puzzle-toggle-label" htmlFor="puzzle-piece-rotation">
              <input
                id="puzzle-piece-rotation"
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
        </div>

        {error ? <p className="puzzle-error">{error}</p> : null}

        <div className="puzzle-actions">
          <button type="button" className="puzzle-button" onClick={onStart} disabled={loading}>
            {loading ? LABEL_LOADING : LABEL_START}
          </button>
          {onClose ? (
            <button type="button" className="puzzle-button-secondary" onClick={onClose}>
              {LABEL_BACK}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
