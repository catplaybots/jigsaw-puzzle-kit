import React from "react";
import { PuzzlePieceCanvas } from "./PuzzlePieceCanvas.jsx";

export function PuzzleLaunchOverlay({ entries, image, durationMs, phase }) {
  if (!entries.length || !image) {
    return null;
  }

  return (
    <div className="puzzle-launch-overlay">
      {entries.map((entry, index) => (
        <div
          key={entry.piece.id}
          className={`puzzle-launch-piece ${phase === "running" ? "is-running" : "is-setup"}`.trim()}
          style={{
            width: entry.width,
            height: entry.height,
            "--launch-start-x": `${entry.startX}px`,
            "--launch-start-y": `${entry.startY}px`,
            "--launch-mid-x": `${entry.midX}px`,
            "--launch-mid-y": `${entry.midY}px`,
            "--launch-end-x": `${entry.endX}px`,
            "--launch-end-y": `${entry.endY}px`,
            "--launch-duration": `${durationMs}ms`,
            "--launch-delay": `${entry.delayMs ?? 0}ms`,
            "--launch-start-rotation": `${entry.startRotation ?? 0}deg`,
            "--launch-mid-rotation": `${entry.midRotation ?? 0}deg`,
            "--launch-end-rotation": `${entry.endRotation ?? 0}deg`,
          }}
        >
          <div
            className={`puzzle-launch-piece-rotor ${phase === "running" ? "is-running" : "is-setup"}`.trim()}
            style={{
              "--launch-duration": `${durationMs}ms`,
              "--launch-delay": `${entry.delayMs ?? 0}ms`,
              "--launch-start-rotation": `${entry.startRotation ?? 0}deg`,
              "--launch-mid-rotation": `${entry.midRotation ?? 0}deg`,
              "--launch-end-rotation": `${entry.endRotation ?? 0}deg`,
            }}
          >
            <PuzzlePieceCanvas
              piece={entry.piece}
              image={image}
              zoom={entry.zoom}
              rotation={0}
              className="is-launch-piece"
              style={{ position: "relative" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
