import React from "react";

export function PuzzleAutoloadScreen({
  title = "Jigsaw Puzzle",
  note = "Preparing the game...",
}) {
  return (
    <div className="puzzle-game">
      <div className="puzzle-launcher">
        <div>
          <h1>{title}</h1>
          <p className="puzzle-launcher-note">{note}</p>
        </div>
      </div>
    </div>
  );
}
