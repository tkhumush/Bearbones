import type { NostrFilter, NostrEvent, RelayMessage, LogEntry } from '../types/nostr';

export type RelayCallbacks = {
  onEvent: (subscriptionId: string, event: NostrEvent) => void;
  onEose: (subscriptionId: string) => void;
  onNotice: (message: string) => void;
  onStatusChange: (url: string, status: 'connecting' | 'connected' | 'disconnected') => void;
  onLog: (entry: LogEntry) => void;
};

let subCounter = 0;

function generateSubId(): string {
  return `bb_${++subCounter}_${Date.now().toString(36)}`;
}

function createLogEntry(
  direction: 'sent' | 'received',
  relayUrl: string,
  raw: string,
  messageType: string,
): LogEntry {
  return {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
    direction,
    relayUrl,
    raw,
    messageType,
  };
}

export function connectToRelay(
  url: string,
  callbacks: RelayCallbacks,
): WebSocket {
  callbacks.onStatusChange(url, 'connecting');

  const ws = new WebSocket(url);

  ws.onopen = () => {
    callbacks.onStatusChange(url, 'connected');
    callbacks.onLog(createLogEntry('received', url, `[Connected to ${url}]`, 'SYSTEM'));
  };

  ws.onclose = () => {
    callbacks.onStatusChange(url, 'disconnected');
    callbacks.onLog(createLogEntry('received', url, `[Disconnected from ${url}]`, 'SYSTEM'));
  };

  ws.onerror = () => {
    callbacks.onLog(createLogEntry('received', url, `[Error on ${url}]`, 'ERROR'));
  };

  ws.onmessage = (msgEvent: MessageEvent) => {
    const raw = msgEvent.data as string;
    try {
      const parsed = JSON.parse(raw) as RelayMessage;
      const type = parsed[0];

      callbacks.onLog(createLogEntry('received', url, raw, type));

      switch (type) {
        case 'EVENT': {
          const [, subId, event] = parsed as ['EVENT', string, NostrEvent];
          callbacks.onEvent(subId, event);
          break;
        }
        case 'EOSE': {
          const [, subId] = parsed as ['EOSE', string];
          callbacks.onEose(subId);
          break;
        }
        case 'NOTICE': {
          const [, message] = parsed as ['NOTICE', string];
          callbacks.onNotice(message);
          break;
        }
      }
    } catch {
      callbacks.onLog(createLogEntry('received', url, raw, 'UNKNOWN'));
    }
  };

  return ws;
}

export function subscribe(
  ws: WebSocket,
  filters: NostrFilter[],
  relayUrl: string,
  onLog: (entry: LogEntry) => void,
): string {
  const subId = generateSubId();
  const message = JSON.stringify(['REQ', subId, ...filters]);
  ws.send(message);
  onLog(createLogEntry('sent', relayUrl, message, 'REQ'));
  return subId;
}

export function closeSubscription(
  ws: WebSocket,
  subscriptionId: string,
  relayUrl: string,
  onLog: (entry: LogEntry) => void,
): void {
  const message = JSON.stringify(['CLOSE', subscriptionId]);
  ws.send(message);
  onLog(createLogEntry('sent', relayUrl, message, 'CLOSE'));
}

export function disconnectRelay(ws: WebSocket): void {
  ws.close();
}

/**
 * One-shot fetch: sends a REQ, collects events until EOSE, then auto-closes.
 * Uses addEventListener so it doesn't interfere with the main onmessage handler.
 */
export function fetchOneShot(
  ws: WebSocket,
  filters: NostrFilter[],
  timeout = 5000,
): Promise<NostrEvent[]> {
  return new Promise((resolve) => {
    if (ws.readyState !== WebSocket.OPEN) {
      resolve([]);
      return;
    }

    const subId = generateSubId();
    const events: NostrEvent[] = [];
    let resolved = false;

    const cleanup = () => {
      if (resolved) return;
      resolved = true;
      ws.removeEventListener('message', onMessage);
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(['CLOSE', subId]));
      }
    };

    const onMessage = (msgEvent: MessageEvent) => {
      try {
        const parsed = JSON.parse(msgEvent.data as string);
        if (parsed[0] === 'EVENT' && parsed[1] === subId) {
          events.push(parsed[2] as NostrEvent);
        } else if (parsed[0] === 'EOSE' && parsed[1] === subId) {
          cleanup();
          resolve(events);
        }
      } catch {
        // ignore parse errors from other messages
      }
    };

    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify(['REQ', subId, ...filters]));

    setTimeout(() => {
      cleanup();
      resolve(events);
    }, timeout);
  });
}
