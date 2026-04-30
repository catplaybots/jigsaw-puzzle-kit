export const PuzzleEventType = {
  LaunchRequested: "puzzle.launch.requested",
  ImageLoadStarted: "puzzle.image.load.started",
  ImageLoadSucceeded: "puzzle.image.load.succeeded",
  ImageLoadFailed: "puzzle.image.load.failed",
  PuzzleStarted: "puzzle.started",
  PiecePlaced: "puzzle.piece.placed",
  ZoomChanged: "puzzle.zoom.changed",
  PreviewOpened: "puzzle.preview.opened",
  PreviewClosed: "puzzle.preview.closed",
  SettingsOpened: "puzzle.settings.opened",
  SettingsClosed: "puzzle.settings.closed",
};

export function emitPuzzleEvent(eventSink, type, payload = {}) {
  if (typeof eventSink !== "function") {
    return;
  }

  eventSink({
    type,
    at: Date.now(),
    payload,
  });
}
