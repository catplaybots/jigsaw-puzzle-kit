import { useEffect, useRef, useState } from "react";
import { loadPuzzleImage } from "../core/imageLoader.js";
import { createPlayablePuzzleModel } from "../core/puzzleModel.js";
import { emitPuzzleEvent, PuzzleEventType } from "../core/puzzleEvents.js";
import { PUZZLE_RUNTIME_STATUS, resolvePuzzleRuntimeStatus } from "../core/puzzleRuntimeStatus.js";
import { createPuzzleState } from "../core/puzzleState.js";
import { resolvePuzzleMode } from "../modes/resolvePuzzleMode.js";

const DEFAULT_LAUNCH_ERROR = "Could not start the puzzle.";

export function usePuzzleLauncher({
  initialImageUrl,
  initialSettings,
  imageAdapter,
  eventSink,
  autoStart,
  mode,
}) {
  const resolvedMode = resolvePuzzleMode(mode);
  const [launchConfig, setLaunchConfig] = useState(() =>
    resolvedMode.settings.createLaunchConfig(initialImageUrl, initialSettings),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [image, setImage] = useState(null);
  const [model, setModel] = useState(null);
  const [pieces, setPieces] = useState([]);
  const [activeGenerationSettings, setActiveGenerationSettings] = useState(null);
  const autoStartKeyRef = useRef("");

  const generationSettings = launchConfig.generation;
  const viewSettings = launchConfig.view;
  const source = launchConfig.imageUrl.trim() || initialImageUrl;
  const autoStartPending = Boolean(
    autoStart &&
    source &&
    !selectedFile &&
    !model &&
    !error,
  );
  const status = resolvePuzzleRuntimeStatus({
    model,
    image,
    loading,
    error,
    autoStartPending,
  });

  const setSourceUrl = (nextValue) => {
    setLaunchConfig((current) => ({
      ...current,
      imageUrl: typeof nextValue === "function" ? nextValue(current.imageUrl) : nextValue,
    }));
    setSelectedFile(null);
  };

  const setSelectedImageFile = (nextFile) => {
    setSelectedFile(nextFile);
    if (nextFile) {
      setLaunchConfig((current) => ({
        ...current,
        imageUrl: "",
      }));
    }
  };

  const setGenerationSettings = (nextValue) => {
    setLaunchConfig((current) => ({
      ...current,
      generation: typeof nextValue === "function" ? nextValue(current.generation) : nextValue,
    }));
  };

  const setViewSettings = (nextValue) => {
    setLaunchConfig((current) => ({
      ...current,
      view: typeof nextValue === "function" ? nextValue(current.view) : nextValue,
    }));
  };

  function resolveSeedKey() {
    if (selectedFile) {
      return [
        "file",
        selectedFile.name,
        selectedFile.size,
        selectedFile.lastModified,
        selectedFile.type,
      ].join("|");
    }

    return source || initialImageUrl || "puzzle";
  }

  function applyLoadedPuzzle(loadedImage, nextGenerationSettings = generationSettings) {
    const appliedGenerationSettings = {
      pieceCount: nextGenerationSettings.pieceCount,
      tabSize: nextGenerationSettings.tabSize,
      curvature: nextGenerationSettings.curvature,
      pieceRotation: Boolean(nextGenerationSettings.pieceRotation),
    };
    const nextModel = createPlayablePuzzleModel(loadedImage, appliedGenerationSettings, {
      seedKey: resolveSeedKey(),
    });
    const nextState = createPuzzleState(nextModel);

    setImage(loadedImage);
    setModel(nextModel);
    setPieces(nextState.pieces);
    setActiveGenerationSettings(appliedGenerationSettings);

    emitPuzzleEvent(eventSink, PuzzleEventType.PuzzleStarted, {
      pieceCount: nextState.pieces.length,
      rows: nextModel.rows,
      cols: nextModel.cols,
      tabSize: appliedGenerationSettings.tabSize,
      curvature: appliedGenerationSettings.curvature,
      pieceRotation: appliedGenerationSettings.pieceRotation,
    });

    return {
      image: loadedImage,
      model: nextModel,
      pieces: nextState.pieces,
      sourceUrl: launchConfig.imageUrl.trim() || initialImageUrl,
      generationSettings: appliedGenerationSettings,
      selectedFile,
    };
  }

  async function launchPuzzle() {
    setLoading(true);
    setError("");
    emitPuzzleEvent(eventSink, PuzzleEventType.LaunchRequested, {
      pieceCount: generationSettings.pieceCount,
      hasSource: Boolean(source || selectedFile),
      tabSize: generationSettings.tabSize,
      curvature: generationSettings.curvature,
      pieceRotation: Boolean(generationSettings.pieceRotation),
    });
    emitPuzzleEvent(eventSink, PuzzleEventType.ImageLoadStarted, {
      sourceKind: selectedFile ? "file" : "url",
    });

    try {
      const loadedImage = imageAdapter
        ? await imageAdapter.loadImage({ source, selectedFile })
        : await loadPuzzleImage({ source, selectedFile });

      emitPuzzleEvent(eventSink, PuzzleEventType.ImageLoadSucceeded, {
        width: loadedImage.width,
        height: loadedImage.height,
      });

      return applyLoadedPuzzle(loadedImage, generationSettings);
    } catch (nextError) {
      const message = nextError instanceof Error ? nextError.message : DEFAULT_LAUNCH_ERROR;
      setError(message);
      emitPuzzleEvent(eventSink, PuzzleEventType.ImageLoadFailed, {
        message,
      });
      return null;
    } finally {
      setLoading(false);
    }
  }

  function rebuildPuzzle(nextGenerationSettings = generationSettings) {
    if (!image) {
      return null;
    }

    setError("");
    return applyLoadedPuzzle(image, nextGenerationSettings);
  }

  useEffect(() => {
    if (!autoStart || loading || model) {
      return;
    }

    if (!source || selectedFile) {
      return;
    }

    const autoStartKey = `${source}|${generationSettings.pieceCount}|${generationSettings.tabSize}|${generationSettings.curvature}|${generationSettings.pieceRotation ? 1 : 0}`;
    if (autoStartKeyRef.current === autoStartKey) {
      return;
    }

    autoStartKeyRef.current = autoStartKey;
    void launchPuzzle();
  }, [
    autoStart,
    generationSettings.curvature,
    generationSettings.pieceRotation,
    generationSettings.pieceCount,
    generationSettings.tabSize,
    initialImageUrl,
    launchConfig.imageUrl,
    loading,
    model,
    selectedFile,
  ]);

  return {
    launchConfig,
    setLaunchConfig,
    sourceUrl: launchConfig.imageUrl,
    setSourceUrl,
    generationSettings,
    setGenerationSettings,
    viewSettings,
    setViewSettings,
    autoStartPending,
    loading,
    error,
    setError,
    selectedFile,
    setSelectedFile: setSelectedImageFile,
    image,
    setImage,
    model,
    setModel,
    activeGenerationSettings,
    pieces,
    setPieces,
    status,
    isPlaying: status === PUZZLE_RUNTIME_STATUS.Playing,
    launchPuzzle,
    rebuildPuzzle,
  };
}
