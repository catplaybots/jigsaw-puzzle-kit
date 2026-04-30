import type {
  PuzzleSessionEvent,
  PuzzleSessionEventEnvelope,
  PuzzleTransportEvent,
} from "./types.js";

export declare const PUZZLE_SESSION_EVENT_SCHEMA_VERSION: 1;

export declare function createPuzzleSessionEventId(): string;
export declare function getPuzzleSessionEventId(event: PuzzleSessionEvent): string;
export declare function getPuzzleSessionEventCreatedAt(event: PuzzleSessionEvent): number;
export declare function getPuzzleSessionEventPlayerId(event: PuzzleSessionEvent): string | undefined;
export declare function getPuzzleSessionEventPlayerName(event: PuzzleSessionEvent): string | undefined;
export declare function createPuzzleSessionEventEnvelope(
  event: PuzzleSessionEvent,
  options?: {
    actorId?: string;
    actorName?: string;
  },
): PuzzleSessionEventEnvelope;
export declare function createPuzzleReplayTransportEvents(events: PuzzleSessionEvent[] | null | undefined): PuzzleTransportEvent[];
export declare function isPuzzleSessionEventEnvelope(value: unknown): value is PuzzleSessionEventEnvelope;
export declare function unwrapPuzzleSessionEvent(value: unknown): PuzzleSessionEvent | null;
