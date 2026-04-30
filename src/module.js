export const PUZZLE_MODULE_CONTRACT_VERSION = 1;
export const PUZZLE_MODULE_ID = "puzzle";

export const puzzleModuleDefinition = {
  contractVersion: PUZZLE_MODULE_CONTRACT_VERSION,
  moduleId: PUZZLE_MODULE_ID,
  title: "Puzzle",
  resourceTypes: ["session"],
  resultTypes: ["puzzle.solved"],
  capabilities: ["view", "interact", "sync", "score"],
  entrypoints: {
    root: "jigsaw-puzzle-kit",
    react: "jigsaw-puzzle-kit/react",
  },
};

export function createPuzzleSessionResource(args) {
  const resourceId = String(args?.sessionId ?? "").trim();
  if (!resourceId) {
    throw new Error("Puzzle session resource requires a non-empty sessionId");
  }

  return {
    moduleId: PUZZLE_MODULE_ID,
    resourceId,
    resourceType: "session",
    title: args.title,
    initialImageUrl: args.initialImageUrl,
    launchSettings: args.launchSettings ? { ...args.launchSettings } : undefined,
  };
}
