const IMAGE_LOAD_ERROR = "Could not load the image. Check the URL or choose a local file.";
const IMAGE_REQUIRED_ERROR = "A puzzle image URL or local image file is required.";

async function finalizeLoadedImage(image) {
  if (typeof image.decode === "function") {
    try {
      await image.decode();
    } catch {
      // Some mobile browsers may reject decode() for cached or blob-backed images even though drawImage works.
    }
  }

  return image;
}

export function loadImageFromSource(source, options = {}) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    if (options.crossOrigin) {
      image.crossOrigin = options.crossOrigin;
    }

    image.decoding = "async";
    image.onload = async () => {
      try {
        resolve(await finalizeLoadedImage(image));
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error(IMAGE_LOAD_ERROR));
    image.src = source;
  });
}

export async function loadPuzzleImage({ source, selectedFile, resolveImageUrl }) {
  if (!source && !selectedFile) {
    throw new Error(IMAGE_REQUIRED_ERROR);
  }

  let resolvedSource = source;
  if (!resolvedSource && selectedFile) {
    resolvedSource = URL.createObjectURL(selectedFile);
  }

  if (!resolvedSource) {
    throw new Error(IMAGE_LOAD_ERROR);
  }

  if (resolvedSource.startsWith("blob:") || resolvedSource.startsWith("data:")) {
    return loadImageFromSource(resolvedSource);
  }

  const strategies = [
    () => loadImageFromSource(resolvedSource),
    () => loadImageFromSource(resolvedSource, { crossOrigin: "anonymous" }),
  ];

  if (resolveImageUrl) {
    strategies.push(() => loadImageFromSource(resolveImageUrl(resolvedSource), { crossOrigin: "anonymous" }));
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
}
