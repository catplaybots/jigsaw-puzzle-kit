import { loadImageFromSource } from "../core/imageLoader.js";

export function createTelegramImageAdapter({ resolveTelegramFileUrl, resolveImageUrl } = {}) {
  return {
    kind: "telegram",
    async loadImage({ source }) {
      if (source && typeof source === "object" && source.kind === "telegram-file") {
        if (typeof resolveTelegramFileUrl !== "function") {
          throw new Error("A Telegram file_id loader has not been configured for this puzzle.");
        }

        return loadImageFromSource(resolveTelegramFileUrl(source.fileId), {
          crossOrigin: "anonymous",
        });
      }

      if (typeof source === "string" && source) {
        const finalUrl = typeof resolveImageUrl === "function" ? resolveImageUrl(source) : source;
        return loadImageFromSource(finalUrl, { crossOrigin: "anonymous" });
      }

      throw new Error("A Telegram file_id or image URL is required.");
    },
  };
}
