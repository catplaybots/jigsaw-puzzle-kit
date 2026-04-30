import type { PuzzleLaunchSettings } from "./types.js";

export const PUZZLE_MODULE_CONTRACT_VERSION = 1;
export const PUZZLE_MODULE_ID = "puzzle";

export type PuzzleModuleCapability = "view" | "interact" | "sync" | "score";
export type PuzzleModuleResourceType = "session";
export type PuzzleModuleResultType = "puzzle.solved";

export type PuzzleModuleDefinition = {
  contractVersion: typeof PUZZLE_MODULE_CONTRACT_VERSION;
  moduleId: typeof PUZZLE_MODULE_ID;
  title: string;
  resourceTypes: readonly PuzzleModuleResourceType[];
  resultTypes: readonly PuzzleModuleResultType[];
  capabilities: readonly PuzzleModuleCapability[];
  entrypoints: {
    root: "jigsaw-puzzle-kit";
    react: "jigsaw-puzzle-kit/react";
  };
};

export type PuzzleSessionResource = {
  moduleId: typeof PUZZLE_MODULE_ID;
  resourceId: string;
  resourceType: "session";
  title?: string;
  initialImageUrl?: string;
  launchSettings?: Partial<PuzzleLaunchSettings>;
};

export const puzzleModuleDefinition: PuzzleModuleDefinition = {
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

export function createPuzzleSessionResource(args: {
  sessionId: string;
  title?: string;
  initialImageUrl?: string;
  launchSettings?: Partial<PuzzleLaunchSettings>;
}): PuzzleSessionResource {
  const resourceId = args.sessionId.trim();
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
