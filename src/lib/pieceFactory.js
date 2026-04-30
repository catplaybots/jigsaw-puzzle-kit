import { generatePuzzlePath } from "./puzzlePath.js";
import { createInitialPieceRotation } from "../core/puzzleRotation.js";

function seededRandom(seed) {
  const value = Math.sin(seed * 123.456) * 1000;
  return value - Math.floor(value);
}

function generateEdges(rows, cols, baseSeed) {
  const edges = { horizontal: {}, vertical: {} };

  for (let row = 0; row < rows - 1; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const id = `h_${row}_${col}`;
      const seed = baseSeed + row * cols + col * 17;
      edges.horizontal[id] = { seed, direction: seededRandom(seed) < 0.5 ? "down" : "up" };
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols - 1; col += 1) {
      const id = `v_${row}_${col}`;
      const seed = baseSeed + row * cols + col * 23;
      edges.vertical[id] = { seed, direction: seededRandom(seed) < 0.5 ? "right" : "left" };
    }
  }

  return edges;
}

function calculateOptimalGrid(imageDimensions, desiredPieceCount) {
  let bestRatio = Number.POSITIVE_INFINITY;
  let bestRows = 0;
  let bestCols = 0;

  for (let rows = 2; rows <= Math.ceil(Math.sqrt(desiredPieceCount) * 2); rows += 1) {
    const cols = Math.ceil(desiredPieceCount / rows);
    const pieceWidth = imageDimensions.width / cols;
    const pieceHeight = imageDimensions.height / rows;
    const ratioDistance = Math.abs(pieceWidth / pieceHeight - 1);
    if (ratioDistance < bestRatio) {
      bestRatio = ratioDistance;
      bestRows = rows;
      bestCols = cols;
    }
  }

  return { rows: bestRows, cols: bestCols };
}

export function createPuzzleModel(image, options = {}) {
  const pieceCount = options.pieceCount ?? 48;
  const tabSizePercent = options.baseTabSizePercent ?? 0.3;
  const seed = options.seed ?? Date.now();
  const { rows, cols } = calculateOptimalGrid(
    { width: image.naturalWidth, height: image.naturalHeight },
    pieceCount,
  );
  const baseWidth = image.naturalWidth / cols;
  const baseHeight = image.naturalHeight / rows;
  const maxSide = Math.max(baseWidth, baseHeight);
  const extension = maxSide * tabSizePercent;
  const tabs = {
    width: (maxSide + extension * 2 - baseWidth) / 2,
    height: (maxSide + extension * 2 - baseHeight) / 2,
  };
  const edges = generateEdges(rows, cols, seed);

  const pieces = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      pieces.push({
        id: `piece_${row}_${col}`,
        row,
        col,
        correctX: col * baseWidth,
        correctY: row * baseHeight,
        boardX: null,
        boardY: null,
        placed: false,
        placedBy: null,
        placedAt: 0,
        inTray: true,
        safetyMarginPercent: tabSizePercent,
        order: seededRandom(seed + row * cols + col * 31),
        rotation: createInitialPieceRotation({
          enabled: Boolean(options.pieceRotation),
          seed,
          row,
          col,
          cols,
        }),
        rotatedAt: 0,
        baseWidth,
        baseHeight,
        tabs,
        imageCrop: {
          x: col * baseWidth,
          y: row * baseHeight,
          width: baseWidth,
          height: baseHeight,
        },
        path: generatePuzzlePath({
          width: baseWidth,
          height: baseHeight,
          puzzleTabSize: options.puzzleTabSize ?? 16,
          puzzleJitter: options.puzzleJitter ?? 1.5,
          puzzleType: options.puzzleType ?? "classic",
          pieceRotation: Boolean(options.pieceRotation),
          position: { row, col },
          grid: { rows, cols },
          edges,
        }),
      });
    }
  }

  pieces.sort((left, right) => left.order - right.order);

  return {
    rows,
    cols,
    imageWidth: image.naturalWidth,
    imageHeight: image.naturalHeight,
    pieces,
  };
}
