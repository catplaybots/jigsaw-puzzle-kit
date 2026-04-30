import { loadImageFromSource } from "../core/imageLoader.js";

const IMAGE_LOAD_ERROR = "Could not load the image. Check the URL or choose a local file.";

function createFileSource(selectedFile) {
  if (!selectedFile) {
    return null;
  }

  return {
    kind: "file",
    source: URL.createObjectURL(selectedFile),
  };
}

function createUrlSource(source) {
  if (!source) {
    return null;
  }

  return {
    kind: "url",
    source,
  };
}

export function createBrowserImageAdapter({ resolveImageUrl } = {}) {
  return {
    kind: "browser",
    async loadImage({ source, selectedFile }) {
      const launchSource = createUrlSource(source) ?? createFileSource(selectedFile);
      if (!launchSource) {
        throw new Error("A puzzle image URL or local image file is required.");
      }

      if (launchSource.source.startsWith("blob:") || launchSource.source.startsWith("data:")) {
        return loadImageFromSource(launchSource.source);
      }

      const strategies = [
        () => loadImageFromSource(launchSource.source),
        () => loadImageFromSource(launchSource.source, { crossOrigin: "anonymous" }),
      ];

      if (resolveImageUrl) {
        strategies.push(() => loadImageFromSource(resolveImageUrl(launchSource.source), { crossOrigin: "anonymous" }));
      }

      let lastError = null;
      for (const strategy of strategies) {
        try {
          return await strategy();
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError ?? new Error(IMAGE_LOAD_ERROR);
    },
  };
}
