import React, { useEffect, useRef } from "react";
import { getCanvasMetrics } from "../core/puzzleMath.js";
import { renderPieceCanvas } from "../lib/renderPiece.js";

function drawBoardCanvas({ canvas, image, model, placedPieces, previewOpacity, pieceCache }) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !image || !model) {
    return;
  }

  const pixelRatio = Math.max(1, Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 3));
  canvas.width = Math.round(model.imageWidth * pixelRatio);
  canvas.height = Math.round(model.imageHeight * pixelRatio);
  canvas.style.width = `${model.imageWidth}px`;
  canvas.style.height = `${model.imageHeight}px`;

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, model.imageWidth, model.imageHeight);

  if (previewOpacity > 0.001) {
    ctx.save();
    ctx.globalAlpha = previewOpacity;
    ctx.drawImage(image, 0, 0, model.imageWidth, model.imageHeight);
    ctx.restore();
  }

  for (const piece of placedPieces) {
    let pieceCanvas = pieceCache.get(piece.id);
    if (!pieceCanvas) {
      pieceCanvas = renderPieceCanvas(piece, image, {
        tabSizePercent: piece.safetyMarginPercent,
        shadow: { color: "rgba(0, 0, 0, 0)", blur: 0, offsetX: 0, offsetY: 0 },
      });
      pieceCache.set(piece.id, pieceCanvas);
    }

    const metrics = getCanvasMetrics(piece, 1);
    const drawX = piece.correctX - metrics.offsetX;
    const drawY = piece.correctY - metrics.offsetY;
    ctx.drawImage(pieceCanvas, drawX, drawY, metrics.width, metrics.height);
  }
}

export function PuzzleBoardCanvas({
  image,
  model,
  placedPieces,
  previewOpacity,
}) {
  const canvasRef = useRef(null);
  const pieceCacheRef = useRef(new Map());

  useEffect(() => {
    pieceCacheRef.current.clear();
  }, [image, model]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image || !model) {
      return;
    }

    drawBoardCanvas({
      canvas,
      image,
      model,
      placedPieces,
      previewOpacity,
      pieceCache: pieceCacheRef.current,
    });
  }, [image, model, placedPieces, previewOpacity]);

  return <canvas ref={canvasRef} className="puzzle-board-canvas" />;
}
