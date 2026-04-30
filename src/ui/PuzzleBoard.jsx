import React from "react";
import { isPlacementEffectActive } from "../core/puzzleEffects.js";
import { getCanvasMetrics } from "../core/puzzleMath.js";
import { PuzzleBoardCanvas } from "./PuzzleBoardCanvas.jsx";
import { PuzzlePieceCanvas } from "./PuzzlePieceCanvas.jsx";

const PLACEMENT_OVERLAY_DURATION = 2200;
const PLACEMENT_SETTLE_DURATION = 90;

export function PuzzleBoard({
  boardViewportRef,
  boardStageRef,
  dragging,
  image,
  isPanning,
  isSpacePressed,
  model,
  offset,
  pieces,
  recentPlacements,
  startDragging,
  zoom,
  previewOpacity,
  touchDragOffset,
}) {
  const now = Date.now();
  const viewportRect = boardViewportRef.current?.getBoundingClientRect() ?? null;
  const activeBadges = recentPlacements
    .map((entry) => {
      const piece = pieces.find((candidate) => candidate.id === entry.pieceId);
      if (!piece || !viewportRect || !isPlacementEffectActive(entry, now)) {
        return null;
      }

      const pieceX = piece.boardX ?? piece.correctX;
      const pieceY = piece.boardY ?? piece.correctY;

      return {
        pieceId: piece.id,
        name: entry.name,
        kind: entry.kind ?? "live",
        left: viewportRect.left + offset.x + (pieceX + piece.baseWidth / 2) * zoom,
        top: viewportRect.top + offset.y + pieceY * zoom - 18,
      };
    })
    .filter(Boolean);
  const highlightedPieceIds = new Set(activeBadges.map((entry) => entry.pieceId));
  const highlightedPieceEntries = new Map(activeBadges.map((entry) => [entry.pieceId, entry]));
  const boardPieces = pieces.filter((piece) => !piece.inTray && piece.id !== dragging?.pieceId);
  const placedPieces = boardPieces.filter((piece) => piece.placed);
  const transientPlacedPieces = placedPieces.filter(
    (piece) => piece.droppedAt && now - piece.droppedAt < PLACEMENT_OVERLAY_DURATION,
  );
  const restoredHighlightedPieces = placedPieces.filter(
    (piece) => highlightedPieceIds.has(piece.id) && !transientPlacedPieces.some((entry) => entry.id === piece.id),
  );
  const activePieces = boardPieces.filter((piece) => !piece.placed);
  const overlayPieces = [...transientPlacedPieces, ...restoredHighlightedPieces, ...activePieces];

  const renderPiece = (piece) => {
    const metrics = getCanvasMetrics(piece, 1);
    const placementEntry = highlightedPieceEntries.get(piece.id);
    const settling = piece.droppedAt && now - piece.droppedAt < PLACEMENT_SETTLE_DURATION;
    const left = (piece.boardX ?? piece.correctX) - metrics.offsetX;
    const top = (piece.boardY ?? piece.correctY) - metrics.offsetY;

    return (
      <PuzzlePieceCanvas
        key={piece.id}
        piece={piece}
        image={image}
        zoom={1}
        className={`${piece.placed ? "is-placed" : "is-active-piece"} ${highlightedPieceIds.has(piece.id) ? "is-highlight" : ""} ${placementEntry?.kind === "restore" ? "is-restore-placement" : ""} ${settling ? "is-drop-settle" : ""}`.trim()}
        style={{ left, top }}
        onPointerDown={
          piece.placed
            ? undefined
            : (event) =>
                startDragging(piece, event, {
                  renderZoom: zoom,
                  renderMarginPercent: piece.safetyMarginPercent,
                  touchDragOffset,
                })
        }
      />
    );
  };

  return (
    <section className="puzzle-board-panel">
      <div
        className={`puzzle-board-scroll ${isPanning ? "is-panning" : ""} ${isSpacePressed ? "is-space-pan-ready" : ""}`.trim()}
        ref={boardViewportRef}
      >
        <div
          ref={boardStageRef}
          className="puzzle-board-stage"
          style={{
            width: model.imageWidth,
            height: model.imageHeight,
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
            "--grid-x": `${model.imageWidth / model.cols}px`,
            "--grid-y": `${model.imageHeight / model.rows}px`,
          }}
        >
          <PuzzleBoardCanvas
            image={image}
            model={model}
            placedPieces={placedPieces}
            previewOpacity={previewOpacity}
          />
          <div className="puzzle-board-grid" />

          <div className="puzzle-board-active-layer">
            {overlayPieces.map(renderPiece)}
          </div>
        </div>

        <div className="puzzle-placement-badge-layer">
          {activeBadges.map((badge) => (
            <div
              key={`${badge.pieceId}-${badge.name}`}
              className={`puzzle-placement-badge ${badge.kind === "restore" ? "is-restore-badge" : ""}`.trim()}
              style={{ left: badge.left, top: badge.top }}
            >
              {badge.name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
