function generateRectanglePath(config) {
  const { width, height } = config;
  return [
    { cmd: "moveTo", x: 0, y: 0 },
    { cmd: "lineTo", x: width, y: 0 },
    { cmd: "lineTo", x: width, y: height },
    { cmd: "lineTo", x: 0, y: height },
    { cmd: "closePath" },
  ];
}

export function generatePuzzlePath(config) {
  const { width, height, puzzleTabSize, puzzleJitter, puzzleType, position, grid, edges } = config;

  if (puzzleTabSize === 0 || puzzleType === "square") {
    return generateRectanglePath(config);
  }

  const { row, col } = position;

  if ((col + row) % 2 === 0) {
    return mirrorPuzzlePath(config);
  }

  const { rows, cols } = grid;

  const randomWithSeed = (localSeed) => {
    const x = Math.sin(localSeed) * 10000;
    return x - Math.floor(x);
  };

  const uniform = (min, max, seed) => min + randomWithSeed(seed) * (max - min);

  const tabScaleFactor = 0.65;
  const t = (puzzleTabSize / 200) * tabScaleFactor;
  const j = puzzleJitter / 100;

  const path = [];
  let flip;
  let a;
  let b;
  let c;
  let d;
  let e;

  const initParams = (edgeSeed) => {
    e = uniform(-j, j, edgeSeed + 1);
    a = e;
    b = uniform(-j, j, edgeSeed + 2);
    c = uniform(-j, j, edgeSeed + 3);
    d = uniform(-j, j, edgeSeed + 4);
  };

  path.push({ cmd: "moveTo", x: 0, y: 0 });

  if (row > 0) {
    const edgeId = `h_${row - 1}_${col}`;
    const { seed, direction } = edges.horizontal[edgeId];
    flip = direction === "down";
    initParams(seed);

    path.push({ cmd: "lineTo", x: 0.2 * width, y: 0 });
    if (!flip) {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.2 + a * 0.1) * width,
        cp1y: 0,
        cp2x: (0.5 + b + d) * width,
        cp2y: (-t + c) * height,
        x: (0.5 - t + b) * width,
        y: (t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 - 2 * t + b - d) * width,
        cp1y: (3 * t + c) * height,
        cp2x: (0.5 + 2 * t + b - d) * width,
        cp2y: (3 * t + c) * height,
        x: (0.5 + t + b) * width,
        y: (t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 + b + d) * width,
        cp1y: (-t + c) * height,
        cp2x: (0.8 + e * 0.1) * width,
        cp2y: 0,
        x: 0.8 * width,
        y: 0,
      });
    } else {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.2 + a * 0.1) * width,
        cp1y: 0,
        cp2x: (0.5 + b + d) * width,
        cp2y: (t + c) * height,
        x: (0.5 - t + b) * width,
        y: (-t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 - 2 * t + b - d) * width,
        cp1y: (-3 * t + c) * height,
        cp2x: (0.5 + 2 * t + b - d) * width,
        cp2y: (-3 * t + c) * height,
        x: (0.5 + t + b) * width,
        y: (-t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 + b + d) * width,
        cp1y: (t + c) * height,
        cp2x: (0.8 + e * 0.1) * width,
        cp2y: 0,
        x: 0.8 * width,
        y: 0,
      });
    }
    path.push({ cmd: "lineTo", x: width, y: 0 });
  } else {
    path.push({ cmd: "lineTo", x: width, y: 0 });
  }

  if (col < cols - 1) {
    const edgeId = `v_${row}_${col}`;
    const { seed, direction } = edges.vertical[edgeId];
    flip = direction === "left";
    initParams(seed);

    path.push({ cmd: "lineTo", x: width, y: 0.2 * height });
    if (!flip) {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: width,
        cp1y: (0.2 + a * 0.1) * height,
        cp2x: width + (-t + c) * width,
        cp2y: (0.5 + b + d) * height,
        x: width + (t + c) * width,
        y: (0.5 - t + b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: width + (3 * t + c) * width,
        cp1y: (0.5 - 2 * t + b - d) * height,
        cp2x: width + (3 * t + c) * width,
        cp2y: (0.5 + 2 * t + b - d) * height,
        x: width + (t + c) * width,
        y: (0.5 + t + b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: width + (-t + c) * width,
        cp1y: (0.5 + b + d) * height,
        cp2x: width,
        cp2y: (0.8 + e * 0.1) * height,
        x: width,
        y: 0.8 * height,
      });
    } else {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: width,
        cp1y: (0.2 + a * 0.1) * height,
        cp2x: width + (t + c) * width,
        cp2y: (0.5 + b + d) * height,
        x: width + (-t + c) * width,
        y: (0.5 - t + b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: width + (-3 * t + c) * width,
        cp1y: (0.5 - 2 * t + b - d) * height,
        cp2x: width + (-3 * t + c) * width,
        cp2y: (0.5 + 2 * t + b - d) * height,
        x: width + (-t + c) * width,
        y: (0.5 + t + b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: width + (t + c) * width,
        cp1y: (0.5 + b + d) * height,
        cp2x: width,
        cp2y: (0.8 + e * 0.1) * height,
        x: width,
        y: 0.8 * height,
      });
    }
    path.push({ cmd: "lineTo", x: width, y: height });
  } else {
    path.push({ cmd: "lineTo", x: width, y: height });
  }

  if (row < rows - 1) {
    const edgeId = `h_${row}_${col}`;
    const { seed, direction } = edges.horizontal[edgeId];
    flip = direction === "down";
    initParams(seed);

    path.push({ cmd: "lineTo", x: 0.8 * width, y: height });
    if (!flip) {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.8 - e * 0.1) * width,
        cp1y: height,
        cp2x: (0.5 - b - d) * width,
        cp2y: height + (-t + c) * height,
        x: (0.5 + t - b) * width,
        y: height + (t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 + 2 * t - b + d) * width,
        cp1y: height + (3 * t + c) * height,
        cp2x: (0.5 - 2 * t - b + d) * width,
        cp2y: height + (3 * t + c) * height,
        x: (0.5 - t - b) * width,
        y: height + (t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 - b - d) * width,
        cp1y: height + (-t + c) * height,
        cp2x: (0.2 - e * 0.1) * width,
        cp2y: height,
        x: 0.2 * width,
        y: height,
      });
    } else {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.8 - e * 0.1) * width,
        cp1y: height,
        cp2x: (0.5 - b - d) * width,
        cp2y: height + (t + c) * height,
        x: (0.5 + t - b) * width,
        y: height + (-t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 + 2 * t - b + d) * width,
        cp1y: height + (-3 * t + c) * height,
        cp2x: (0.5 - 2 * t - b + d) * width,
        cp2y: height + (-3 * t + c) * height,
        x: (0.5 - t - b) * width,
        y: height + (-t + c) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (0.5 - b - d) * width,
        cp1y: height + (t + c) * height,
        cp2x: (0.2 - e * 0.1) * width,
        cp2y: height,
        x: 0.2 * width,
        y: height,
      });
    }
    path.push({ cmd: "lineTo", x: 0, y: height });
  } else {
    path.push({ cmd: "lineTo", x: 0, y: height });
  }

  if (col > 0) {
    const edgeId = `v_${row}_${col - 1}`;
    const { seed, direction } = edges.vertical[edgeId];
    flip = direction === "left";
    initParams(seed);

    path.push({ cmd: "lineTo", x: 0, y: 0.8 * height });
    if (!flip) {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: 0,
        cp1y: (0.8 - e * 0.1) * height,
        cp2x: (-t + c) * width,
        cp2y: (0.5 - b - d) * height,
        x: (t + c) * width,
        y: (0.5 + t - b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (3 * t + c) * width,
        cp1y: (0.5 + 2 * t - b + d) * height,
        cp2x: (3 * t + c) * width,
        cp2y: (0.5 - 2 * t - b + d) * height,
        x: (t + c) * width,
        y: (0.5 - t - b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (-t + c) * width,
        cp1y: (0.5 - b - d) * height,
        cp2x: 0,
        cp2y: (0.2 - e * 0.1) * height,
        x: 0,
        y: 0.2 * height,
      });
    } else {
      path.push({
        cmd: "bezierCurveTo",
        cp1x: 0,
        cp1y: (0.8 - e * 0.1) * height,
        cp2x: (t + c) * width,
        cp2y: (0.5 - b - d) * height,
        x: (-t + c) * width,
        y: (0.5 + t - b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (-3 * t + c) * width,
        cp1y: (0.5 + 2 * t - b + d) * height,
        cp2x: (-3 * t + c) * width,
        cp2y: (0.5 - 2 * t - b + d) * height,
        x: (-t + c) * width,
        y: (0.5 - t - b) * height,
      });
      path.push({
        cmd: "bezierCurveTo",
        cp1x: (t + c) * width,
        cp1y: (0.5 - b - d) * height,
        cp2x: 0,
        cp2y: (0.2 - e * 0.1) * height,
        x: 0,
        y: 0.2 * height,
      });
    }
    path.push({ cmd: "lineTo", x: 0, y: 0 });
  } else {
    path.push({ cmd: "lineTo", x: 0, y: 0 });
  }

  path.push({ cmd: "closePath" });
  return path;
}

export function mirrorPuzzlePath(config) {
  const { width, height, puzzleTabSize, puzzleJitter, position, grid, edges } = config;
  const { row, col } = position;
  const { rows, cols } = grid;

  const randomWithSeed = (localSeed) => {
    const x = Math.sin(localSeed) * 10000;
    return x - Math.floor(x);
  };

  const uniform = (min, max, seed) => min + randomWithSeed(seed) * (max - min);
  const tabScaleFactor = 0.65;
  const t = (puzzleTabSize / 200) * tabScaleFactor;
  const j = puzzleJitter / 100;

  const path = [];
  let flip;
  let a;
  let b;
  let c;
  let d;
  let e;

  const initParams = (edgeSeed) => {
    e = uniform(-j, j, edgeSeed + 1);
    a = e;
    b = uniform(-j, j, edgeSeed + 2);
    c = uniform(-j, j, edgeSeed + 3);
    d = uniform(-j, j, edgeSeed + 4);
  };

  path.push({ cmd: "moveTo", x: 0, y: 0 });

  if (col > 0) {
    const edgeId = `v_${row}_${col - 1}`;
    const { seed, direction } = edges.vertical[edgeId];
    flip = direction === "left";
    initParams(seed);

    path.push({ cmd: "lineTo", x: 0, y: 0.2 * height });
    if (!flip) {
      path.push({ cmd: "bezierCurveTo", cp1x: 0, cp1y: (0.2 + a * 0.1) * height, cp2x: (-t + c) * width, cp2y: (0.5 + b + d) * height, x: (t + c) * width, y: (0.5 - t + b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (3 * t + c) * width, cp1y: (0.5 - 2 * t + b - d) * height, cp2x: (3 * t + c) * width, cp2y: (0.5 + 2 * t + b - d) * height, x: (t + c) * width, y: (0.5 + t + b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (-t + c) * width, cp1y: (0.5 + b + d) * height, cp2x: 0, cp2y: (0.8 + e * 0.1) * height, x: 0, y: 0.8 * height });
    } else {
      path.push({ cmd: "bezierCurveTo", cp1x: 0, cp1y: (0.2 + a * 0.1) * height, cp2x: (t + c) * width, cp2y: (0.5 + b + d) * height, x: (-t + c) * width, y: (0.5 - t + b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (-3 * t + c) * width, cp1y: (0.5 - 2 * t + b - d) * height, cp2x: (-3 * t + c) * width, cp2y: (0.5 + 2 * t + b - d) * height, x: (-t + c) * width, y: (0.5 + t + b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (t + c) * width, cp1y: (0.5 + b + d) * height, cp2x: 0, cp2y: (0.8 + e * 0.1) * height, x: 0, y: 0.8 * height });
    }
    path.push({ cmd: "lineTo", x: 0, y: height });
  } else {
    path.push({ cmd: "lineTo", x: 0, y: height });
  }

  if (row < rows - 1) {
    const edgeId = `h_${row}_${col}`;
    const { seed, direction } = edges.horizontal[edgeId];
    flip = direction === "down";
    initParams(seed);
    path.push({ cmd: "lineTo", x: 0.2 * width, y: height });
    if (!flip) {
      path.push({ cmd: "bezierCurveTo", cp1x: (0.2 + a * 0.1) * width, cp1y: height, cp2x: (0.5 + b + d) * width, cp2y: height + (-t + c) * height, x: (0.5 - t + b) * width, y: height + (t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 - 2 * t + b - d) * width, cp1y: height + (3 * t + c) * height, cp2x: (0.5 + 2 * t + b - d) * width, cp2y: height + (3 * t + c) * height, x: (0.5 + t + b) * width, y: height + (t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 + b + d) * width, cp1y: height + (-t + c) * height, cp2x: (0.8 + e * 0.1) * width, cp2y: height, x: 0.8 * width, y: height });
    } else {
      path.push({ cmd: "bezierCurveTo", cp1x: (0.2 + a * 0.1) * width, cp1y: height, cp2x: (0.5 + b + d) * width, cp2y: height + (t + c) * height, x: (0.5 - t + b) * width, y: height + (-t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 - 2 * t + b - d) * width, cp1y: height + (-3 * t + c) * height, cp2x: (0.5 + 2 * t + b - d) * width, cp2y: height + (-3 * t + c) * height, x: (0.5 + t + b) * width, y: height + (-t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 + b + d) * width, cp1y: height + (t + c) * height, cp2x: (0.8 + e * 0.1) * width, cp2y: height, x: 0.8 * width, y: height });
    }
    path.push({ cmd: "lineTo", x: width, y: height });
  } else {
    path.push({ cmd: "lineTo", x: width, y: height });
  }

  if (col < cols - 1) {
    const edgeId = `v_${row}_${col}`;
    const { seed, direction } = edges.vertical[edgeId];
    flip = direction === "left";
    initParams(seed);
    path.push({ cmd: "lineTo", x: width, y: 0.8 * height });
    if (!flip) {
      path.push({ cmd: "bezierCurveTo", cp1x: width, cp1y: (0.8 - e * 0.1) * height, cp2x: width + (-t + c) * width, cp2y: (0.5 - b - d) * height, x: width + (t + c) * width, y: (0.5 + t - b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: width + (3 * t + c) * width, cp1y: (0.5 + 2 * t - b + d) * height, cp2x: width + (3 * t + c) * width, cp2y: (0.5 - 2 * t - b + d) * height, x: width + (t + c) * width, y: (0.5 - t - b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: width + (-t + c) * width, cp1y: (0.5 - b - d) * height, cp2x: width, cp2y: (0.2 - e * 0.1) * height, x: width, y: 0.2 * height });
    } else {
      path.push({ cmd: "bezierCurveTo", cp1x: width, cp1y: (0.8 - e * 0.1) * height, cp2x: width + (t + c) * width, cp2y: (0.5 - b - d) * height, x: width + (-t + c) * width, y: (0.5 + t - b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: width + (-3 * t + c) * width, cp1y: (0.5 + 2 * t - b + d) * height, cp2x: width + (-3 * t + c) * width, cp2y: (0.5 - 2 * t - b + d) * height, x: width + (-t + c) * width, y: (0.5 - t - b) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: width + (t + c) * width, cp1y: (0.5 - b - d) * height, cp2x: width, cp2y: (0.2 - e * 0.1) * height, x: width, y: 0.2 * height });
    }
    path.push({ cmd: "lineTo", x: width, y: 0 });
  } else {
    path.push({ cmd: "lineTo", x: width, y: 0 });
  }

  if (row > 0) {
    const edgeId = `h_${row - 1}_${col}`;
    const { seed, direction } = edges.horizontal[edgeId];
    flip = direction === "down";
    initParams(seed);
    path.push({ cmd: "lineTo", x: 0.8 * width, y: 0 });
    if (!flip) {
      path.push({ cmd: "bezierCurveTo", cp1x: (0.8 - e * 0.1) * width, cp1y: 0, cp2x: (0.5 - b - d) * width, cp2y: (-t + c) * height, x: (0.5 + t - b) * width, y: (t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 + 2 * t - b + d) * width, cp1y: (3 * t + c) * height, cp2x: (0.5 - 2 * t - b + d) * width, cp2y: (3 * t + c) * height, x: (0.5 - t - b) * width, y: (t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 - b - d) * width, cp1y: (-t + c) * height, cp2x: (0.2 - e * 0.1) * width, cp2y: 0, x: 0.2 * width, y: 0 });
    } else {
      path.push({ cmd: "bezierCurveTo", cp1x: (0.8 - e * 0.1) * width, cp1y: 0, cp2x: (0.5 - b - d) * width, cp2y: (t + c) * height, x: (0.5 + t - b) * width, y: (-t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 + 2 * t - b + d) * width, cp1y: (-3 * t + c) * height, cp2x: (0.5 - 2 * t - b + d) * width, cp2y: (-3 * t + c) * height, x: (0.5 - t - b) * width, y: (-t + c) * height });
      path.push({ cmd: "bezierCurveTo", cp1x: (0.5 - b - d) * width, cp1y: (t + c) * height, cp2x: (0.2 - e * 0.1) * width, cp2y: 0, x: 0.2 * width, y: 0 });
    }
    path.push({ cmd: "lineTo", x: 0, y: 0 });
  } else {
    path.push({ cmd: "lineTo", x: 0, y: 0 });
  }

  path.push({ cmd: "closePath" });
  return path;
}
