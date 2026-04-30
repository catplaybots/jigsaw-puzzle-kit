import type {
  PuzzleGenerationSettings,
  PuzzleImageLike,
  PuzzleImageSource,
  PuzzleLaunchConfig,
  PuzzleLaunchSettings,
  PuzzleModel,
  PuzzlePiece,
  PuzzlePlacementEvent,
  PuzzleReservation,
  PuzzleSessionEvent,
  PuzzleSessionSnapshot,
  PuzzleSnapshotStore,
  PuzzleTelemetrySink,
  PuzzleTransport,
  PuzzleViewSettings,
  PuzzleViewState,
} from "../types.js";

export declare function createPlayablePuzzleModel(
  image: PuzzleImageLike,
  generationSettings: PuzzleGenerationSettings,
  options?: {
    seedKey?: string;
  },
): PuzzleModel;

export declare function createLaunchConfig(
  initialImageUrl: string,
  initialSettings?: Partial<PuzzleLaunchSettings>,
): PuzzleLaunchConfig;

export declare function createGenerationSettings(
  initialSettings?: Partial<PuzzleLaunchSettings>,
): PuzzleGenerationSettings;

export declare function createViewSettings(initialSettings?: Partial<PuzzleLaunchSettings>): PuzzleViewSettings;

export declare function createPuzzleState(model: PuzzleModel): { pieces: PuzzlePiece[] };

export declare function derivePuzzleView(
  model: PuzzleModel,
  pieces: PuzzlePiece[],
  traySlots: Array<{
    piece: PuzzlePiece;
    reservation: PuzzleReservation | null;
    isGhost: boolean;
    isInteractive: boolean;
  }>,
  trayZoom: number,
): PuzzleViewState;

export declare function applyPieceDrop(args: {
  draggingPieceId: string;
  event: {
    clientX: number;
    clientY: number;
  };
  viewportRect: Pick<DOMRect, "left" | "right" | "top" | "bottom">;
  pieces: PuzzlePiece[];
  model: PuzzleModel;
  playerName: string;
  transform: {
    x: number;
    y: number;
    zoom: number;
  };
  zoom: number;
  dragOffset: {
    offsetRatioX: number;
    offsetRatioY: number;
    touchOffsetY?: number;
  };
  now?: number;
}): {
  nextPieces: PuzzlePiece[];
  placementEvent: PuzzlePlacementEvent | null;
};

export declare const RESERVATION_TTL_MS: number;
export declare const RESERVE_BROADCAST_DELAY_MS: number;
export declare const RELEASE_VISIBILITY_HOLD_MS: number;

export declare function createPuzzleSessionSnapshot(args: {
  sessionId: string;
  imageUrl: string;
  generationSettings: PuzzleGenerationSettings;
  pieces: PuzzlePiece[];
}): PuzzleSessionSnapshot;

export declare function canRestorePuzzleSession(
  snapshot: PuzzleSessionSnapshot | null,
  imageUrl: string,
  generationSettings: PuzzleGenerationSettings,
): boolean;

export declare function applyPuzzleSessionSnapshot(
  pieces: PuzzlePiece[],
  snapshot: PuzzleSessionSnapshot | null,
): PuzzlePiece[];

export declare function applyRemotePlacementToPieces(
  pieces: PuzzlePiece[],
  placement: Extract<PuzzleSessionEvent, { type: "piece.place" }>,
): PuzzlePiece[];

export declare function isReservationActive(
  reservation: { expiresAt: number } | null | undefined,
  now?: number,
): boolean;

export declare function pruneExpiredReservations<T extends Record<string, { expiresAt: number }>>(
  reservations: T,
  now?: number,
): T;

export declare function createPuzzleLocalSnapshotStore(): PuzzleSnapshotStore;
export declare function loadPuzzleSessionSnapshot(sessionId: string): PuzzleSessionSnapshot | null;
export declare function savePuzzleSessionSnapshot(sessionId: string, snapshot: PuzzleSessionSnapshot): void;

export declare function loadPuzzleImage(args: {
  source: PuzzleImageSource;
  selectedFile: File | null;
  resolveImageUrl?: (url: string) => string;
}): Promise<PuzzleImageLike>;

export declare const PuzzleEventType: Record<string, string>;

export declare function emitPuzzleEvent(
  eventSink: PuzzleTelemetrySink | undefined,
  type: string,
  payload?: Record<string, unknown>,
): void;

export declare const PUZZLE_RUNTIME_STATUS: {
  Launcher: "launcher";
  AutoLoading: "autoloading";
  Playing: "playing";
  Error: "error";
};

export declare function resolvePuzzleRuntimeStatus(args: {
  model: PuzzleModel | null;
  image: PuzzleImageLike | null;
  loading: boolean;
  error: string;
  autoStartPending: boolean;
}): "launcher" | "autoloading" | "playing" | "error";

export declare function createBroadcastPuzzleTransport(sessionId: string): PuzzleTransport | null;
