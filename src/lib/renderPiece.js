function drawPiecePath(ctx, piece) {
  ctx.beginPath();
  for (const command of piece.path) {
    switch (command.cmd) {
      case "moveTo":
        ctx.moveTo(command.x, command.y);
        break;
      case "lineTo":
        ctx.lineTo(command.x, command.y);
        break;
      case "bezierCurveTo":
        ctx.bezierCurveTo(command.cp1x, command.cp1y, command.cp2x, command.cp2y, command.x, command.y);
        break;
      case "closePath":
        ctx.closePath();
        break;
      default:
        break;
    }
  }
}

export function renderPieceCanvas(piece, image, options = {}) {
  const tabSizePercent = options.tabSizePercent ?? piece.safetyMarginPercent ?? 0.3;
  const stroke = options.stroke ?? { color: "rgba(32, 23, 18, 0.28)", width: 1.4 };
  const shadow = options.shadow ?? { color: "rgba(0, 0, 0, 0.18)", blur: 10, offsetX: 0, offsetY: 7 };
  const pixelRatio = Math.max(1, Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 3));

  const maxDimension = Math.max(piece.baseWidth, piece.baseHeight);
  const extension = maxDimension * tabSizePercent;
  const total = maxDimension + extension * 2;
  const offsetX = (total - piece.baseWidth) / 2;
  const offsetY = (total - piece.baseHeight) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(total * pixelRatio);
  canvas.height = Math.round(total * pixelRatio);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable");
  }

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.save();
  ctx.translate(offsetX, offsetY);

  ctx.save();
  ctx.shadowColor = shadow.color;
  ctx.shadowBlur = shadow.blur;
  ctx.shadowOffsetX = shadow.offsetX;
  ctx.shadowOffsetY = shadow.offsetY;
  drawPiecePath(ctx, piece);
  ctx.fillStyle = "rgba(0,0,0,0.95)";
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawPiecePath(ctx, piece);
  ctx.clip();

  const sourceX = Math.max(0, piece.imageCrop.x - piece.tabs.width);
  const sourceY = Math.max(0, piece.imageCrop.y - piece.tabs.height);
  const sourceWidth = Math.min(image.width - sourceX, piece.imageCrop.width + piece.tabs.width * 2);
  const sourceHeight = Math.min(image.height - sourceY, piece.imageCrop.height + piece.tabs.height * 2);
  const destX = -offsetX + (sourceX - (piece.imageCrop.x - piece.tabs.width));
  const destY = -offsetY + (sourceY - (piece.imageCrop.y - piece.tabs.height));

  ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, destX, destY, sourceWidth, sourceHeight);
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  drawPiecePath(ctx, piece);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  return canvas;
}
