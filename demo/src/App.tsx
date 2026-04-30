import { useMemo, useState } from "react";
import { PuzzleMiniGame } from "jigsaw-puzzle-kit/react";
import "jigsaw-puzzle-kit/styles.css";

const SAMPLE_IMAGE_URL = `${import.meta.env.BASE_URL}sample-puzzle.svg`;

export function App() {
  const [sessionKey, setSessionKey] = useState(0);
  const initialSettings = useMemo(
    () => ({
      pieceCount: 16,
      previewOpacity: 0.18,
      trayHeight: 0.3,
      pieceRotation: true,
      tabSize: 32,
      curvature: 1.25,
    }),
    [],
  );

  return (
    <main className="demo-shell">
      <PuzzleMiniGame
        key={sessionKey}
        initialImageUrl={SAMPLE_IMAGE_URL}
        initialSettings={initialSettings}
        autoStart
        playerId="demo-player"
        playerName="Demo player"
      />

      <div className="demo-actions" role="toolbar" aria-label="Demo actions">
        <button type="button" onClick={() => setSessionKey((current) => current + 1)}>
          New puzzle
        </button>
      </div>
    </main>
  );
}
