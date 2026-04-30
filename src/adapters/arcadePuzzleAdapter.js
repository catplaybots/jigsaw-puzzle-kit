import { createBrowserImageAdapter } from "./browserImageAdapter.js";

export function createArcadePuzzleAdapter({
  session,
  settings,
  resolveImageUrl,
} = {}) {
  const puzzle = session?.puzzle;

  return {
    initialImageUrl: typeof puzzle?.imageUrl === "string" ? puzzle.imageUrl : "",
    initialSettings: settings && typeof settings === "object" ? settings : {},
    imageAdapter: createBrowserImageAdapter({ resolveImageUrl }),
  };
}
