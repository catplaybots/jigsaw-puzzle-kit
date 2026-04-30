import type {
  PuzzleImageAdapter,
  PuzzleLaunchSettings,
} from "../types.js";

export declare function createBrowserImageAdapter(args?: {
  resolveImageUrl?: (url: string) => string;
}): PuzzleImageAdapter;

export declare function createArcadePuzzleAdapter(args?: {
  session?: Record<string, unknown>;
  settings?: Partial<PuzzleLaunchSettings>;
  resolveImageUrl?: (url: string) => string;
}): {
  initialImageUrl: string;
  initialSettings: Partial<PuzzleLaunchSettings>;
  imageAdapter: PuzzleImageAdapter;
};

export declare function createTelegramImageAdapter(args?: {
  resolveTelegramFileUrl?: (fileId: string) => string;
  resolveImageUrl?: (url: string) => string;
}): PuzzleImageAdapter;
