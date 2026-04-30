import type { PuzzleMode } from "../types.js";

export declare const PUZZLE_MODE_IDS: Record<string, string>;
export declare function createClassicPuzzleMode(): PuzzleMode;
export declare function listPuzzleModes(): PuzzleMode[];
export declare function resolvePuzzleMode(mode: string | PuzzleMode | null | undefined): PuzzleMode;
