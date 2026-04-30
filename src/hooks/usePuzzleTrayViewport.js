import { useCallback, useEffect, useRef, useState } from "react";

export function usePuzzleTrayViewport() {
  const trayViewportElementRef = useRef(null);
  const observerRef = useRef(null);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 0,
  );

  const syncWidthRef = useRef(() => {});
  syncWidthRef.current = () => {
    const element = trayViewportElementRef.current;
    const nextWidth = element?.clientWidth || window.innerWidth || 0;
    setViewportWidth(nextWidth);
  };

  const setTrayViewportRef = useCallback((element) => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    trayViewportElementRef.current = element;

    if (!element) {
      return;
    }

    syncWidthRef.current();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => syncWidthRef.current());
      observer.observe(element);
      observerRef.current = observer;
    }
  }, []);

  useEffect(() => {
    const syncWidth = () => {
      syncWidthRef.current();
    };

    syncWidth();

    const visualViewport = window.visualViewport;
    window.addEventListener("resize", syncWidth);
    visualViewport?.addEventListener("resize", syncWidth);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
      window.removeEventListener("resize", syncWidth);
      visualViewport?.removeEventListener("resize", syncWidth);
    };
  }, []);

  return {
    trayViewportRef: setTrayViewportRef,
    trayViewportElementRef,
    viewportWidth,
    ready: Boolean(trayViewportElementRef.current) && viewportWidth > 0,
  };
}
