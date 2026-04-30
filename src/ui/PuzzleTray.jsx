import React from "react";
import { PuzzlePieceCanvas } from "./PuzzlePieceCanvas.jsx";

export function PuzzleTray({
  traySlots,
  trayLayout,
  trayViewportRef,
  image,
  startDragging,
  trayZoom,
  touchDragOffset,
  reorderTransitionMs,
  hidden = false,
}) {
  const preventContextMenu = (event) => {
    event.preventDefault();
  };

  return (
    <section className={`puzzle-tray ${hidden ? "is-intro-hidden" : ""}`.trim()} onContextMenu={preventContextMenu}>
      <div className="puzzle-tray-viewport" ref={trayViewportRef} onContextMenu={preventContextMenu}>
        <div
          className="puzzle-tray-grid"
          style={{
            height: trayLayout.height,
            "--tray-reorder-duration": `${reorderTransitionMs}ms`,
          }}
        >
          {trayLayout.slots.map(({ piece, reservation, isGhost, isInteractive, x, y }, index) => (
          <div
            key={piece.id}
            className={`puzzle-tray-slot ${isGhost ? "is-ghost-slot" : ""}`.trim()}
            style={{ transform: `translate(${x}px, ${y}px)`, zIndex: trayLayout.slots.length - index }}
          >
            <PuzzlePieceCanvas
              piece={piece}
              image={image}
              zoom={trayZoom}
              className={`is-tray-piece ${isGhost ? "is-ghost-piece" : ""}`.trim()}
              style={{ position: "relative" }}
              onPointerDown={
                !hidden && isInteractive
                  ? (event) =>
                      startDragging(piece, event, {
                        renderZoom: trayZoom,
                        renderMarginPercent: piece.safetyMarginPercent,
                        touchDragOffset,
                      })
                  : undefined
              }
            />
            {reservation?.playerName ? <div className="puzzle-tray-reservation">{reservation.playerName}</div> : null}
          </div>
          ))}
        </div>
      </div>
    </section>
  );
}
