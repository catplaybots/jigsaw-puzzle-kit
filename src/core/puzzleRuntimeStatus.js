export const PUZZLE_RUNTIME_STATUS = {
  Launcher: "launcher",
  AutoLoading: "autoloading",
  Playing: "playing",
  Error: "error",
};

export function resolvePuzzleRuntimeStatus({
  model,
  image,
  loading,
  error,
  autoStartPending,
}) {
  if (model && image) {
    return PUZZLE_RUNTIME_STATUS.Playing;
  }

  if (loading || autoStartPending) {
    return PUZZLE_RUNTIME_STATUS.AutoLoading;
  }

  if (error) {
    return PUZZLE_RUNTIME_STATUS.Error;
  }

  return PUZZLE_RUNTIME_STATUS.Launcher;
}
