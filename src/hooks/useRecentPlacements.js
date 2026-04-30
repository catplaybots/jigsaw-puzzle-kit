import { useEffect, useState } from "react";
import { shouldRetainPlacementEffect } from "../core/puzzleEffects.js";

export function useRecentPlacements() {
  const [recentPlacements, setRecentPlacements] = useState([]);

  useEffect(() => {
    if (!recentPlacements.length) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setRecentPlacements((current) => current.filter((entry) => shouldRetainPlacementEffect(entry)));
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [recentPlacements]);

  return { recentPlacements, setRecentPlacements };
}
