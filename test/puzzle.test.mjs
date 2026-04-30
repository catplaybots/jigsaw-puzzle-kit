import test from "node:test";
import assert from "node:assert/strict";
import {
  applyPuzzleSessionSnapshot,
  createGenerationSettings,
  createPuzzleSessionResource,
  createPuzzleReplayTransportEvents,
  createPuzzleSessionEventEnvelope,
  createPuzzleSessionSnapshot,
  createViewSettings,
  isPuzzleSessionEventEnvelope,
  puzzleModuleDefinition,
  pruneExpiredReservations,
  unwrapPuzzleSessionEvent,
} from "../src/index.js";

test("createPuzzleSessionEventEnvelope records stable metadata for place events", () => {
  const event = {
    id: "evt-1",
    type: "piece.place",
    sessionId: "session-1",
    pieceId: "piece-1",
    playerId: "42",
    playerName: "Ada",
    placedAt: 1234,
  };

  const envelope = createPuzzleSessionEventEnvelope(event);

  assert.deepEqual(envelope, {
    schemaVersion: 1,
    eventId: "evt-1",
    eventType: "piece.place",
    sessionId: "session-1",
    actorId: "42",
    actorName: "Ada",
    clientCreatedAt: 1234,
    event,
  });
});

test("puzzle module definition exposes a stable reusable-module contract", () => {
  assert.equal(puzzleModuleDefinition.contractVersion, 1);
  assert.equal(puzzleModuleDefinition.moduleId, "puzzle");
  assert.deepEqual(puzzleModuleDefinition.resourceTypes, ["session"]);
  assert.deepEqual(puzzleModuleDefinition.resultTypes, ["puzzle.solved"]);
  assert.equal(puzzleModuleDefinition.entrypoints.root, "jigsaw-puzzle-kit");

  const resource = createPuzzleSessionResource({
    sessionId: "session-1",
    initialImageUrl: "https://example.test/image.png",
    launchSettings: {
      pieceCount: 9,
    },
  });

  assert.deepEqual(resource, {
    moduleId: "puzzle",
    resourceId: "session-1",
    resourceType: "session",
    title: undefined,
    initialImageUrl: "https://example.test/image.png",
    launchSettings: {
      pieceCount: 9,
    },
  });
});

test("createPuzzleReplayTransportEvents marks joined-room history as replay", () => {
  const payloads = createPuzzleReplayTransportEvents([
    {
      id: "evt-1",
      type: "piece.reserve",
      sessionId: "session-1",
      pieceId: "piece-1",
      playerId: "42",
      playerName: "Ada",
      startedAt: 1000,
      expiresAt: 2000,
    },
  ]);

  assert.equal(payloads.length, 1);
  assert.equal(payloads[0].source, "replay");
  assert.equal(payloads[0].event.type, "piece.reserve");
});

test("createPuzzleSessionSnapshot and applyPuzzleSessionSnapshot preserve placed pieces only", () => {
  const pieces = [
    {
      id: "a",
      placed: true,
      placedById: "1",
      placedBy: "Ada",
      placedAt: 10,
      correctX: 100,
      correctY: 200,
      rotation: 90,
      rotatedAt: 10,
    },
    {
      id: "b",
      placed: false,
      placedById: null,
      placedBy: null,
      placedAt: 0,
      correctX: 300,
      correctY: 400,
      rotation: 45,
      rotatedAt: 0,
    },
  ];

  const snapshot = createPuzzleSessionSnapshot({
    sessionId: "session-1",
    imageUrl: "https://example.test/image.png",
    generationSettings: {
      pieceCount: 24,
      tabSize: 30,
      curvature: 1.1,
      pieceRotation: true,
    },
    pieces,
  });

  const restored = applyPuzzleSessionSnapshot(pieces, snapshot);

  assert.equal(snapshot.placedPieces.length, 1);
  assert.equal(restored[0].placed, true);
  assert.equal(restored[0].boardX, 100);
  assert.equal(restored[0].rotation, 0);
  assert.equal(restored[1].placed, false);
  assert.equal(restored[1].inTray, true);
});

test("pruneExpiredReservations drops only stale reservations", () => {
  const reservations = {
    a: {
      pieceId: "a",
      playerId: "1",
      playerName: "Ada",
      expiresAt: 50,
    },
    b: {
      pieceId: "b",
      playerId: "2",
      playerName: "Lin",
      expiresAt: 150,
    },
  };

  const pruned = pruneExpiredReservations(reservations, 100);

  assert.deepEqual(pruned, {
    b: reservations.b,
  });
});

test("unwrapPuzzleSessionEvent supports both envelopes and raw events", () => {
  const event = {
    id: "evt-7",
    type: "piece.release",
    sessionId: "session-1",
    pieceId: "piece-7",
    playerId: "42",
    releasedAt: 777,
  };

  const envelope = createPuzzleSessionEventEnvelope(event);

  assert.equal(isPuzzleSessionEventEnvelope(envelope), true);
  assert.deepEqual(unwrapPuzzleSessionEvent(envelope), event);
  assert.deepEqual(unwrapPuzzleSessionEvent(event), event);
});

test("createViewSettings clamps invalid embed values into the playable range", () => {
  const settings = createViewSettings({
    previewOpacity: 4,
    trayHeight: 28,
    trayGap: -100,
    touchDragOffset: 999,
  });

  assert.deepEqual(settings, {
    previewOpacity: 0.5,
    trayHeight: 0.4,
    trayGap: -50,
    touchDragOffset: 100,
  });
});

test("createGenerationSettings clamps broken launch settings instead of propagating them", () => {
  const settings = createGenerationSettings({
    pieceCount: 2,
    tabSize: -10,
    curvature: 99,
    pieceRotation: "true",
  });

  assert.deepEqual(settings, {
    pieceCount: 4,
    tabSize: 0,
    curvature: 2.4,
    pieceRotation: true,
  });
});
