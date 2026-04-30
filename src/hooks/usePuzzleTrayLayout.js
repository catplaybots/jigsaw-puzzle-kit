import { useMemo } from "react";
import { getCanvasMetrics } from "../core/puzzleMath.js";

const TRAY_PADDING_X = 10;
const TRAY_PADDING_TOP = 8;
const TRAY_PADDING_BOTTOM = 10;

function resolveTrayGapPx(width, trayGapPercent) {
  return width * (trayGapPercent / 100);
}

export function computeTrayLayout(traySlots, trayZoom, trayGap, viewportWidth) {
  const innerWidth = Math.max(0, viewportWidth - TRAY_PADDING_X * 2);
  let cursorX = 0;
  let cursorY = 0;
  let rowHeight = 0;
  let rowGap = 0;

  const slots = traySlots.map((slot) => {
    const metrics = getCanvasMetrics(slot.piece, trayZoom);
    const gapPx = resolveTrayGapPx(metrics.width, trayGap);

    if (cursorX > 0 && cursorX + metrics.width > innerWidth) {
      cursorX = 0;
      cursorY += rowHeight + rowGap;
      rowHeight = 0;
      rowGap = 0;
    }

    const positionedSlot = {
      ...slot,
      x: TRAY_PADDING_X + cursorX,
      y: TRAY_PADDING_TOP + cursorY,
      width: metrics.width,
      height: metrics.height,
    };

    cursorX += metrics.width + gapPx;
    rowHeight = Math.max(rowHeight, metrics.height);
    rowGap = gapPx;
    return positionedSlot;
  });

  return {
    slots,
    height: TRAY_PADDING_TOP + cursorY + rowHeight + TRAY_PADDING_BOTTOM,
    paddingX: TRAY_PADDING_X,
    paddingTop: TRAY_PADDING_TOP,
  };
}

export function usePuzzleTrayLayout(traySlots, trayZoom, trayGap, viewportWidth) {
  return useMemo(
    () => computeTrayLayout(traySlots, trayZoom, trayGap, viewportWidth),
    [trayGap, traySlots, trayZoom, viewportWidth],
  );
}
