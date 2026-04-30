const SNAPSHOT_VERSION = 1;

function getSnapshotKey(sessionId) {
  return `adventure:puzzle:session:${sessionId}`;
}

export function loadPuzzleSessionSnapshot(sessionId) {
  if (!sessionId || typeof window === "undefined" || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(getSnapshotKey(sessionId));
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== SNAPSHOT_VERSION) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function savePuzzleSessionSnapshot(sessionId, snapshot) {
  if (!sessionId || typeof window === "undefined" || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(getSnapshotKey(sessionId), JSON.stringify(snapshot));
  } catch {
    // ignore browser storage failures
  }
}

export function createPuzzleLocalSnapshotStore() {
  return {
    load: loadPuzzleSessionSnapshot,
    save: savePuzzleSessionSnapshot,
  };
}
