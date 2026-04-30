# Jigsaw Puzzle Kit

A React jigsaw puzzle toolkit with event-based sessions, replayable moves, generation settings, and embeddable UI primitives.

Jigsaw Puzzle Kit turns an image URL or local image file into an interactive puzzle. It includes a ready mini-game surface, reusable puzzle model helpers, session snapshots, transport events, and settings for piece count, tabs, curvature, rotation, tray layout, preview opacity, and touch drag behavior.

## What It Includes

- A playable React jigsaw mini-game.
- Puzzle piece generation and placement mechanics.
- Session event envelopes for multiplayer or replay boundaries.
- Snapshot helpers for restoring placed pieces.
- Local snapshot storage and BroadcastChannel transport adapters.
- Browser image loading adapters for URLs and local files.
- Tunable puzzle generation and view settings.

## Install

```bash
npm install jigsaw-puzzle-kit react
```

## Quick Start

```tsx
import { PuzzleMiniGame } from "jigsaw-puzzle-kit/react";
import "jigsaw-puzzle-kit/styles.css";

export function App() {
  return (
    <PuzzleMiniGame
      initialImageUrl="https://example.com/image.jpg"
      initialSettings={{ pieceCount: 24, pieceRotation: true }}
      playerId="local-user"
      playerName="Local user"
    />
  );
}
```

## Demo

```bash
npm install
npm run dev
```

The demo starts with an embedded generated-looking illustration, then lets you paste an image URL or choose a local image.

## Scripts

```bash
npm run build
npm test
npm run build:demo
```

## Package Exports

- `jigsaw-puzzle-kit`: protocol, session helpers, settings, adapters, modes, and core model helpers.
- `jigsaw-puzzle-kit/react`: `PuzzleMiniGame`, reusable gameplay surfaces, autoload screen, and controller hook.
- `jigsaw-puzzle-kit/styles.css`: default puzzle UI styles.

## Future App Idea

This package is a natural fit for prompt-generated puzzles: a user enters a prompt, an image API generates the artwork, and the generated image becomes a playable jigsaw puzzle.

## License

MIT
