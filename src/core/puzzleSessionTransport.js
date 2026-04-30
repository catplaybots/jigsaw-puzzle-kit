export function createBroadcastPuzzleTransport(sessionId) {
  if (!sessionId || typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
    return null;
  }

  const channel = new BroadcastChannel(`adventure:puzzle:${sessionId}`);

  return {
    sendEvent(event) {
      channel.postMessage(event);
    },
    subscribe(handler) {
      const listener = (event) =>
        handler({
          event: event.data,
          source: "live",
        });
      channel.addEventListener("message", listener);
      return () => channel.removeEventListener("message", listener);
    },
    close() {
      channel.close();
    },
  };
}
