import type { RefObject } from "react";

export type PuzzleSetStateAction<T> = T | ((current: T) => T);

export type PuzzleGenerationSettings = {
  pieceCount: number;
  tabSize: number;
  curvature: number;
  pieceRotation: boolean;
};

export type PuzzleViewSettings = {
  previewOpacity: number;
  trayHeight: number;
  trayGap: number;
  touchDragOffset: number;
};

export type PuzzleLaunchSettings = PuzzleGenerationSettings & PuzzleViewSettings;

export type PuzzleLaunchConfig = {
  imageUrl: string;
  generation: PuzzleGenerationSettings;
  view: PuzzleViewSettings;
};

export type PuzzleInput =
  | {
      kind: "image_url";
      imageUrl: string;
      label?: string;
    }
  | {
      kind: "media_asset";
      assetId: string;
      imageUrl: string;
      label?: string;
    };

export type PuzzleSolvedResult = {
  schemaVersion: 1;
  moduleId: "puzzle";
  resultType: "puzzle.solved";
  sessionId: string;
  imageUrl: string;
  solvedAt: number;
  placedCount: number;
  totalPieces: number;
  playerId?: string;
  playerName?: string;
};

export type PuzzlePlacedPiece = {
  pieceId: string;
  placedById: string | null;
  placedByName: string;
  placedAt: number;
};

export type PuzzleSessionSnapshot = {
  version: number;
  sessionId: string;
  imageUrl: string;
  generationSettings: PuzzleGenerationSettings;
  placedPieces: PuzzlePlacedPiece[];
  updatedAt: number;
};

export type PuzzleReserveEvent = {
  id: string;
  type: "piece.reserve";
  sessionId: string;
  pieceId: string;
  playerId: string;
  playerName: string;
  startedAt: number;
  expiresAt: number;
};

export type PuzzleReleaseEvent = {
  id: string;
  type: "piece.release";
  sessionId: string;
  pieceId: string;
  playerId: string;
  releasedAt: number;
};

export type PuzzlePlaceEvent = {
  id: string;
  type: "piece.place";
  sessionId: string;
  pieceId: string;
  playerId: string;
  playerName: string;
  placedAt: number;
};

export type PuzzleSessionEvent = PuzzleReserveEvent | PuzzleReleaseEvent | PuzzlePlaceEvent;

export type PuzzleTransportEventSource = "replay" | "live";

export type PuzzleTransportEvent = {
  event: PuzzleSessionEvent;
  source: PuzzleTransportEventSource;
};

export type PuzzleTransport = {
  sendEvent: (event: PuzzleSessionEvent) => void;
  subscribe: (handler: (payload: PuzzleTransportEvent) => void) => () => void;
  close?: () => void;
};

export type PuzzleTelemetryEvent = {
  type: string;
  at: number;
  payload: Record<string, unknown>;
};

export type PuzzleTelemetrySink = (event: PuzzleTelemetryEvent) => void;

export type PuzzleSnapshotStore = {
  load?: (sessionId: string) => PuzzleSessionSnapshot | null;
  save?: (sessionId: string, snapshot: PuzzleSessionSnapshot) => void;
};

export type PuzzleSessionEventEnvelope = {
  schemaVersion: 1;
  eventId: string;
  eventType: PuzzleSessionEvent["type"];
  sessionId: string;
  actorId?: string;
  actorName?: string;
  clientCreatedAt: number;
  event: PuzzleSessionEvent;
};

export type PuzzleRoomAccess = {
  canEdit: boolean;
  canView: boolean;
};

export type PuzzleImageLike = HTMLImageElement & {
  naturalWidth: number;
  naturalHeight: number;
  width: number;
  height: number;
};

export type PuzzleImageSource =
  | string
  | {
      kind: "telegram-file";
      fileId: string;
    };

export type PuzzlePieceTabs = {
  width: number;
  height: number;
};

export type PuzzlePieceImageCrop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PuzzlePiece = {
  id: string;
  row: number;
  col: number;
  correctX: number;
  correctY: number;
  boardX: number | null;
  boardY: number | null;
  placed: boolean;
  placedBy: string | null;
  placedById?: string | null;
  placedAt: number;
  droppedAt?: number | null;
  inTray: boolean;
  safetyMarginPercent: number;
  order: number;
  rotation: number;
  rotatedAt: number;
  baseWidth: number;
  baseHeight: number;
  tabs: PuzzlePieceTabs;
  imageCrop: PuzzlePieceImageCrop;
  path: string;
};

export type PuzzleModel = {
  rows: number;
  cols: number;
  imageWidth: number;
  imageHeight: number;
  pieces: PuzzlePiece[];
};

export type PuzzlePlacementEvent = {
  pieceId: string;
  name: string;
  time: number;
};

export type PuzzlePlacementEffectKind = "live" | "restore";

export type PuzzlePlacementEffect = {
  pieceId: string;
  name: string;
  time: number;
  displayAt: number;
  kind: PuzzlePlacementEffectKind;
};

export type PuzzleReservation = {
  pieceId: string;
  playerId: string;
  playerName: string;
  expiresAt: number;
};

export type PuzzleTrayState = {
  orderedPieceIds: string[];
  compactEvery: number;
  compactedPlacedCount: number;
};

export type PuzzleTraySlot = {
  piece: PuzzlePiece;
  reservation: PuzzleReservation | null;
  isGhost: boolean;
  isInteractive: boolean;
};

export type PuzzleTrayLayoutSlot = PuzzleTraySlot & {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PuzzleTrayLayout = {
  slots: PuzzleTrayLayoutSlot[];
  height: number;
  paddingX: number;
  paddingTop: number;
};

export type PuzzleViewportOffset = {
  x: number;
  y: number;
};

export type PuzzleZoomOptions = {
  snapToFit?: boolean;
  syncTray?: boolean;
};

export type PuzzleViewportState = {
  boardViewportRef: RefObject<HTMLDivElement | null>;
  boardStageRef: RefObject<HTMLDivElement | null>;
  zoom: number;
  fitZoom: number;
  trayZoom: number;
  offset: PuzzleViewportOffset;
  isPanning: boolean;
  isSpacePressed: boolean;
  setZoom: (valueOrUpdater: PuzzleSetStateAction<number>, options?: PuzzleZoomOptions) => number;
  zoomByStep: (delta: number) => number;
  centerBoard: (zoom?: number) => void;
  fitBoard: () => void;
  clampZoom: (nextZoom: number, options?: PuzzleZoomOptions) => number;
};

export type PuzzleDragState = {
  pieceId: string;
  pointerId: number;
  pointerX: number;
  pointerY: number;
  startPointerX: number;
  startPointerY: number;
  offsetX: number;
  offsetY: number;
  offsetRatioX: number;
  offsetRatioY: number;
  renderZoom: number;
  renderMarginPercent?: number;
  pointerType: string;
  button: number;
  moved: boolean;
  rotated: boolean;
  startedAt: number;
  touchOffsetY: number;
};

export type PuzzleDragStartOptions = {
  renderZoom?: number;
  renderMarginPercent?: number;
  touchDragOffset?: number;
};

export type PuzzlePointerEventLike = {
  preventDefault: () => void;
  currentTarget: {
    getBoundingClientRect: () => DOMRect;
  };
  clientX: number;
  clientY: number;
  pointerId: number;
  pointerType?: string;
  button?: number;
};

export type PuzzleDragController = {
  dragging: PuzzleDragState | null;
  floatingPiece: PuzzlePiece | null;
  floatingLayerRef: RefObject<HTMLDivElement | null>;
  startDragging: (piece: PuzzlePiece, event: PuzzlePointerEventLike, options?: PuzzleDragStartOptions) => void;
};

export type PuzzleRuntimeStatus = "launcher" | "autoloading" | "playing" | "error";

export type PuzzleImageAdapter = {
  kind?: string;
  loadImage: (args: { source: PuzzleImageSource; selectedFile: File | null }) => Promise<PuzzleImageLike>;
};

export type PuzzleLaunchResult = {
  image: PuzzleImageLike;
  model: PuzzleModel;
  pieces: PuzzlePiece[];
  sourceUrl: string;
  generationSettings: PuzzleGenerationSettings;
  selectedFile: File | null;
};

export type PuzzleRuntimeState = {
  launchConfig: PuzzleLaunchConfig;
  setLaunchConfig: (nextValue: PuzzleSetStateAction<PuzzleLaunchConfig>) => void;
  sourceUrl: string;
  setSourceUrl: (nextValue: PuzzleSetStateAction<string>) => void;
  generationSettings: PuzzleGenerationSettings;
  setGenerationSettings: (nextValue: PuzzleSetStateAction<PuzzleGenerationSettings>) => void;
  viewSettings: PuzzleViewSettings;
  setViewSettings: (nextValue: PuzzleSetStateAction<PuzzleViewSettings>) => void;
  autoStartPending: boolean;
  loading: boolean;
  error: string;
  setError: (nextValue: PuzzleSetStateAction<string>) => void;
  selectedFile: File | null;
  setSelectedFile: (nextFile: File | null) => void;
  image: PuzzleImageLike | null;
  setImage: (nextImage: PuzzleImageLike | null) => void;
  model: PuzzleModel | null;
  setModel: (nextModel: PuzzleModel | null) => void;
  activeGenerationSettings: PuzzleGenerationSettings | null;
  pieces: PuzzlePiece[];
  setPieces: (nextValue: PuzzleSetStateAction<PuzzlePiece[]>) => void;
  status: PuzzleRuntimeStatus;
  isPlaying: boolean;
  launchPuzzle: () => Promise<PuzzleLaunchResult | null>;
  rebuildPuzzle: (nextGenerationSettings?: PuzzleGenerationSettings) => PuzzleLaunchResult | null;
  settingsOpen: boolean;
  setSettingsOpen: (nextValue: PuzzleSetStateAction<boolean>) => void;
  previewOpen: boolean;
  setPreviewOpen: (nextValue: PuzzleSetStateAction<boolean>) => void;
};

export type PuzzleSessionState = {
  reservationsByPieceId: Record<string, PuzzleReservation>;
  beginLocalDrag: (pieceId: string) => void;
  finishLocalDrag: (args: { pieceId: string; placementEvent: PuzzlePlacementEvent | null }) => void;
  canDragPiece: (pieceId: string) => boolean;
};

export type PuzzleViewState = {
  placedCount: number;
  trayZoom: number;
  traySlots: PuzzleTraySlot[];
};

export type PuzzleIntroStatus = "idle" | "pending" | "running" | "completed" | "skipped" | "failed";

export type PuzzleIntroState = {
  key: string;
  status: PuzzleIntroStatus;
  startedAt: number;
};

export type PuzzleLaunchAnimationEntry = {
  piece: PuzzlePiece;
  zoom: number;
  delayMs: number;
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
  width: number;
  height: number;
  startRotation: number;
  midRotation: number;
  endRotation: number;
};

export type PuzzleLaunchAnimationPhase = "idle" | "setup" | "running" | "completed";

export type PuzzleLaunchAnimationState = {
  entries: PuzzleLaunchAnimationEntry[];
  isActive: boolean;
  isReady: boolean;
  phase: PuzzleLaunchAnimationPhase;
  completedKey: string;
  durationMs: number;
  variant: string;
};

export type PuzzleModeSessionArgs = {
  model?: PuzzleModel | null;
  image?: PuzzleImageLike | null;
  sessionConfig?: PuzzleSessionConfig | null;
};

export type PuzzleMode = {
  id: string;
  settings: {
    createGenerationSettings: (initialSettings?: Partial<PuzzleLaunchSettings>) => PuzzleGenerationSettings;
    createViewSettings: (initialSettings?: Partial<PuzzleLaunchSettings>) => PuzzleViewSettings;
    createLaunchConfig: (initialImageUrl: string, initialSettings?: Partial<PuzzleLaunchSettings>) => PuzzleLaunchConfig;
  };
  session: {
    shouldRunIntro: (args: PuzzleModeSessionArgs) => boolean;
  };
  presentation: {
    intro: {
      enabled: boolean;
      variant: string;
      durationMs: number;
    };
    tray: {
      reorderTransitionMs: number;
    };
  };
  view: {
    deriveView: (
      model: PuzzleModel,
      pieces: PuzzlePiece[],
      traySlots: PuzzleTraySlot[],
      trayZoom: number,
    ) => PuzzleViewState;
  };
};

export type PuzzleSessionConfig = {
  sessionId: string;
  transport: PuzzleTransport;
  snapshot?: PuzzleSessionSnapshot | null;
  snapshotStore?: PuzzleSnapshotStore | null;
};

export type PuzzleControllerActions = {
  launchPuzzle: () => Promise<PuzzleLaunchResult | null>;
  rebuildPuzzle: (nextGenerationSettings?: PuzzleGenerationSettings) => PuzzleLaunchResult | null;
  toggleSettings: () => void;
  openPreview: () => void;
  closePreview: () => void;
  closeSettings: () => void;
  fitBoard: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setZoom: (valueOrUpdater: PuzzleSetStateAction<number>) => void;
  startDragging: PuzzleDragController["startDragging"];
};

export type PuzzleController = {
  runtime: PuzzleRuntimeState;
  mode: PuzzleMode;
  activeGenerationSettings: PuzzleGenerationSettings;
  viewport: PuzzleViewportState;
  introState: PuzzleIntroState;
  recentPlacements: {
    recentPlacements: PuzzlePlacementEffect[];
    setRecentPlacements: (nextValue: PuzzleSetStateAction<PuzzlePlacementEffect[]>) => void;
  };
  drag: PuzzleDragController;
  session: PuzzleSessionState;
  tray: {
    trayState: PuzzleTrayState;
    traySlots: PuzzleTraySlot[];
  };
  trayLayout: {
    trayViewportRef: (element: HTMLDivElement | null) => void;
    trayLayout: PuzzleTrayLayout;
    ready: boolean;
  };
  launchAnimation: PuzzleLaunchAnimationState;
  view: PuzzleViewState | null;
  actions: PuzzleControllerActions;
};
