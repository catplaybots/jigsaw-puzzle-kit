import { fileURLToPath } from "node:url";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const demoDir = path.dirname(fileURLToPath(import.meta.url));
const packageDir = path.resolve(demoDir, "..");

export default defineConfig({
  root: demoDir,
  base: "./",
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: "jigsaw-puzzle-kit/react",
        replacement: path.resolve(packageDir, "src/react/index.js"),
      },
      {
        find: "jigsaw-puzzle-kit/styles.css",
        replacement: path.resolve(packageDir, "src/PuzzleMiniGame.css"),
      },
      {
        find: "jigsaw-puzzle-kit",
        replacement: path.resolve(packageDir, "src/index.js"),
      },
    ],
  },
  build: {
    outDir: path.resolve(demoDir, "dist"),
    emptyOutDir: true,
  },
});
