import { useCallback, useEffect, useState } from "react";

const INTRO_MEASUREMENT_TIMEOUT_MS = 900;

function isIntroTerminal(status) {
  return status === "completed" || status === "skipped" || status === "failed";
}

export function usePuzzleIntroState({
  animationKey,
  enabled,
}) {
  const [introState, setIntroState] = useState({ key: "", status: "idle", startedAt: 0 });

  useEffect(() => {
    if (!animationKey) {
      setIntroState({ key: "", status: "idle", startedAt: 0 });
      return;
    }

    setIntroState((current) =>
      current.key === animationKey
        ? current
        : {
            key: animationKey,
            status: enabled ? "pending" : "skipped",
            startedAt: enabled ? Date.now() : 0,
          },
    );
  }, [animationKey, enabled]);

  useEffect(() => {
    if (introState.status !== "pending") {
      return;
    }

    const elapsed = Date.now() - introState.startedAt;
    if (elapsed >= INTRO_MEASUREMENT_TIMEOUT_MS) {
      setIntroState((current) =>
        current.key === animationKey && current.status === "pending"
          ? { ...current, status: "skipped" }
          : current,
      );
      return;
    }

    const timeout = window.setTimeout(() => {
      setIntroState((current) =>
        current.key === animationKey && current.status === "pending"
          ? { ...current, status: "skipped" }
          : current,
      );
    }, INTRO_MEASUREMENT_TIMEOUT_MS - elapsed);

    return () => window.clearTimeout(timeout);
  }, [animationKey, introState.startedAt, introState.status]);

  const markReady = useCallback(() => {
    setIntroState((current) =>
      current.key === animationKey && current.status === "pending"
        ? { ...current, status: "running" }
        : current,
    );
  }, [animationKey]);

  const markCompleted = useCallback((completedKey) => {
    if (completedKey !== animationKey) {
      return;
    }

    setIntroState((current) =>
      current.key === animationKey && current.status === "running"
        ? { ...current, status: "completed" }
        : current,
    );
  }, [animationKey]);

  return {
    introState,
    isTerminal: isIntroTerminal(introState.status),
    markReady,
    markCompleted,
  };
}
