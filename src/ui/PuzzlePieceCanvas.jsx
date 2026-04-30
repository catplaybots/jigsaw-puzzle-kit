import React, { memo, useEffect, useMemo, useRef } from "react";
import { getCanvasMetrics } from "../core/puzzleMath.js";
import { renderPieceCanvas } from "../lib/renderPiece.js";

function PuzzlePieceCanvasComponent({
  piece,
  image,
  zoom = 1,
  rotation = piece.rotation ?? 0,
  className = "",
  badge = null,
  style,
  onPointerDown,
  marginPercent,
}) {
  const canvasRef = useRef(null);
  const naturalMetrics = useMemo(() => {
    if (typeof marginPercent === "number") {
      return getCanvasMetrics({ ...piece, safetyMarginPercent: marginPercent }, 1);
    }

    return getCanvasMetrics(piece, 1);
  }, [marginPercent, piece]);

  const metrics = useMemo(() => {
    if (typeof marginPercent === "number") {
      return getCanvasMetrics({ ...piece, safetyMarginPercent: marginPercent }, zoom);
    }

    return getCanvasMetrics(piece, zoom);
  }, [marginPercent, piece, zoom]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) {
      return;
    }

    const rendered = renderPieceCanvas(piece, image, {
      tabSizePercent: typeof marginPercent === "number" ? marginPercent : piece.safetyMarginPercent,
    });
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const pixelRatio = Math.max(1, Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 3));

    canvas.width = Math.round(naturalMetrics.width * pixelRatio);
    canvas.height = Math.round(naturalMetrics.height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, naturalMetrics.width, naturalMetrics.height);
    ctx.drawImage(rendered, 0, 0, naturalMetrics.width, naturalMetrics.height);
  }, [image, marginPercent, naturalMetrics.height, naturalMetrics.width, piece]);

  return (
    <div
      className={`puzzle-piece ${className}`.trim()}
      style={{ width: metrics.width, height: metrics.height, ...style }}
      onPointerDown={onPointerDown}
    >
      <canvas ref={canvasRef} style={{ transform: `rotate(${rotation}deg)` }} />
      {badge ? <div className="puzzle-piece-badge">{badge}</div> : null}
    </div>
  );
}

export const PuzzlePieceCanvas = memo(PuzzlePieceCanvasComponent, (prevProps, nextProps) => {
  return (
    prevProps.piece === nextProps.piece &&
    prevProps.image === nextProps.image &&
    prevProps.zoom === nextProps.zoom &&
    prevProps.rotation === nextProps.rotation &&
    prevProps.className === nextProps.className &&
    prevProps.badge === nextProps.badge &&
    prevProps.marginPercent === nextProps.marginPercent &&
    prevProps.onPointerDown === nextProps.onPointerDown &&
    prevProps.style?.left === nextProps.style?.left &&
    prevProps.style?.top === nextProps.style?.top &&
    prevProps.style?.position === nextProps.style?.position
  );
});
