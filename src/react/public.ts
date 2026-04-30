import type { ComponentType } from "react";
import type {
  PuzzleController,
  PuzzleImageAdapter,
  PuzzleLaunchSettings,
  PuzzleMode,
  PuzzleSessionConfig,
  PuzzleTelemetrySink,
} from "../types.js";

export type PuzzleMiniGameStatus = {
  status: "launcher" | "autoloading" | "playing" | "error";
  error: string;
};

export type PuzzleControllerOptions = {
  initialImageUrl?: string;
  initialSettings?: Partial<PuzzleLaunchSettings>;
  playerId?: string;
  playerName?: string;
  imageAdapter?: PuzzleImageAdapter;
  eventSink?: PuzzleTelemetrySink;
  sessionConfig?: PuzzleSessionConfig | null;
  autoStart?: boolean;
  mode?: string | PuzzleMode | null;
};

export type PuzzleMiniGameProps = {
  initialImageUrl?: string;
  initialSettings?: Partial<PuzzleLaunchSettings>;
  playerId?: string;
  playerName?: string;
  sessionConfig?: PuzzleSessionConfig | null;
  autoStart?: boolean;
  onClose?: () => void;
  onStatusChange?: (status: PuzzleMiniGameStatus) => void;
  resolveImageUrl?: (url: string) => string;
  imageAdapter?: PuzzleImageAdapter;
  eventSink?: PuzzleTelemetrySink;
  modeId?: string;
  mode?: PuzzleMode | null;
};

export type PuzzleSurfaceProps = {
  controller: PuzzleController;
  onClose?: () => void;
};

export type PuzzleAutoloadScreenProps = {
  title?: string;
  note?: string;
};

export declare const PuzzleMiniGame: ComponentType<PuzzleMiniGameProps>;
export declare const PuzzleGameplaySurface: ComponentType<PuzzleSurfaceProps>;
export declare const PuzzleLauncherSurface: ComponentType<PuzzleSurfaceProps>;
export declare const PuzzleAutoloadScreen: ComponentType<PuzzleAutoloadScreenProps>;
export declare const usePuzzleController: (args: PuzzleControllerOptions) => PuzzleController;
