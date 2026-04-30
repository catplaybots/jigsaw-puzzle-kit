export const PUZZLE_SESSION_EVENT_SCHEMA_VERSION = 1;

function fallbackRandomId() {
  return `pse_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function createPuzzleSessionEventId() {
  const randomUuid = globalThis.crypto?.randomUUID?.bind(globalThis.crypto);
  return randomUuid ? `pse_${randomUuid()}` : fallbackRandomId();
}

export function getPuzzleSessionEventId(event) {
  return typeof event?.id === "string" && event.id.trim() ? event.id : "";
}

export function getPuzzleSessionEventCreatedAt(event) {
  if (!event || typeof event !== "object") {
    return Date.now();
  }

  if (event.type === "piece.reserve") {
    return typeof event.startedAt === "number" ? event.startedAt : Date.now();
  }

  if (event.type === "piece.place") {
    return typeof event.placedAt === "number" ? event.placedAt : Date.now();
  }

  return typeof event.releasedAt === "number" ? event.releasedAt : Date.now();
}

export function getPuzzleSessionEventPlayerId(event) {
  return typeof event?.playerId === "string" && event.playerId.trim() ? event.playerId : undefined;
}

export function getPuzzleSessionEventPlayerName(event) {
  return typeof event?.playerName === "string" && event.playerName.trim() ? event.playerName : undefined;
}

export function createPuzzleSessionEventEnvelope(
  event,
  options = {},
) {
  return {
    schemaVersion: PUZZLE_SESSION_EVENT_SCHEMA_VERSION,
    eventId: getPuzzleSessionEventId(event),
    eventType: event.type,
    sessionId: event.sessionId,
    actorId: options.actorId ?? getPuzzleSessionEventPlayerId(event),
    actorName: options.actorName ?? getPuzzleSessionEventPlayerName(event),
    clientCreatedAt: getPuzzleSessionEventCreatedAt(event),
    event,
  };
}

export function createPuzzleReplayTransportEvents(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  return events.map((event) => ({
    event,
    source: "replay",
  }));
}

export function isPuzzleSessionEventEnvelope(value) {
  if (!isRecord(value) || value.schemaVersion !== PUZZLE_SESSION_EVENT_SCHEMA_VERSION) {
    return false;
  }

  return typeof value.eventId === "string"
    && typeof value.eventType === "string"
    && typeof value.sessionId === "string"
    && typeof value.clientCreatedAt === "number"
    && unwrapPuzzleSessionEvent(value.event) !== null;
}

export function unwrapPuzzleSessionEvent(value) {
  const normalizedEvent = normalizePuzzleSessionEvent(value);
  if (normalizedEvent) {
    return normalizedEvent;
  }

  if (!isRecord(value) || value.schemaVersion !== PUZZLE_SESSION_EVENT_SCHEMA_VERSION) {
    return null;
  }

  return normalizePuzzleSessionEvent(value.event);
}

function normalizePuzzleSessionEvent(value) {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.sessionId !== "string" || typeof value.pieceId !== "string") {
    return null;
  }

  if (value.type === "piece.reserve") {
    return typeof value.playerId === "string"
      && typeof value.playerName === "string"
      && typeof value.startedAt === "number"
      && typeof value.expiresAt === "number"
      ? {
          id: value.id,
          type: "piece.reserve",
          sessionId: value.sessionId,
          pieceId: value.pieceId,
          playerId: value.playerId,
          playerName: value.playerName,
          startedAt: value.startedAt,
          expiresAt: value.expiresAt,
        }
      : null;
  }

  if (value.type === "piece.release") {
    return typeof value.playerId === "string" && typeof value.releasedAt === "number"
      ? {
          id: value.id,
          type: "piece.release",
          sessionId: value.sessionId,
          pieceId: value.pieceId,
          playerId: value.playerId,
          releasedAt: value.releasedAt,
        }
      : null;
  }

  if (value.type === "piece.place") {
    return typeof value.playerId === "string"
      && typeof value.playerName === "string"
      && typeof value.placedAt === "number"
      ? {
          id: value.id,
          type: "piece.place",
          sessionId: value.sessionId,
          pieceId: value.pieceId,
          playerId: value.playerId,
          playerName: value.playerName,
          placedAt: value.placedAt,
        }
      : null;
  }

  return null;
}
