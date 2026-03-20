import { createContext, useContext, useReducer, useCallback, useRef, type ReactNode } from 'react';
import type { NostrEvent, NostrFilter, ConnectionStatus, LogEntry, Subscription, ProfileMetadata } from '../types/nostr';
import {
  connectToRelay,
  subscribe as relaySubscribe,
  closeSubscription,
  disconnectRelay,
  fetchOneShot,
  type RelayCallbacks,
} from '../services/relayService';

// --- State ---

interface RelayState {
  url: string;
  status: ConnectionStatus;
}

interface AppState {
  relays: RelayState[];
  events: NostrEvent[];
  subscriptions: Subscription[];
  log: LogEntry[];
}

const initialState: AppState = {
  relays: [
    { url: 'wss://relay.damus.io', status: 'disconnected' },
    { url: 'wss://nos.lol', status: 'disconnected' },
    { url: 'wss://relay.nostr.band', status: 'disconnected' },
  ],
  events: [],
  subscriptions: [],
  log: [],
};

// --- Actions ---

type Action =
  | { type: 'ADD_RELAY'; url: string }
  | { type: 'REMOVE_RELAY'; url: string }
  | { type: 'SET_RELAY_URL'; index: number; url: string }
  | { type: 'SET_RELAY_STATUS'; url: string; status: ConnectionStatus }
  | { type: 'ADD_EVENT'; event: NostrEvent }
  | { type: 'CLEAR_EVENTS' }
  | { type: 'ADD_SUBSCRIPTION'; subscription: Subscription }
  | { type: 'REMOVE_SUBSCRIPTION'; id: string }
  | { type: 'ADD_LOG'; entry: LogEntry }
  | { type: 'CLEAR_LOG' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_RELAY':
      return { ...state, relays: [...state.relays, { url: action.url, status: 'disconnected' }] };
    case 'REMOVE_RELAY':
      return { ...state, relays: state.relays.filter(r => r.url !== action.url) };
    case 'SET_RELAY_URL':
      return {
        ...state,
        relays: state.relays.map((r, i) => (i === action.index ? { ...r, url: action.url } : r)),
      };
    case 'SET_RELAY_STATUS':
      return {
        ...state,
        relays: state.relays.map(r => (r.url === action.url ? { ...r, status: action.status } : r)),
      };
    case 'ADD_EVENT':
      return { ...state, events: [action.event, ...state.events].slice(0, 500) };
    case 'CLEAR_EVENTS':
      return { ...state, events: [] };
    case 'ADD_SUBSCRIPTION':
      return { ...state, subscriptions: [...state.subscriptions, action.subscription] };
    case 'REMOVE_SUBSCRIPTION':
      return { ...state, subscriptions: state.subscriptions.filter(s => s.id !== action.id) };
    case 'ADD_LOG':
      return { ...state, log: [...state.log, action.entry].slice(-1000) };
    case 'CLEAR_LOG':
      return { ...state, log: [] };
    default:
      return state;
  }
}

// --- Context ---

interface NostrContextValue {
  state: AppState;
  connect: (url: string) => void;
  disconnect: (url: string) => void;
  addRelay: (url: string) => void;
  removeRelay: (url: string) => void;
  setRelayUrl: (index: number, url: string) => void;
  sendSubscription: (relayUrl: string, filters: NostrFilter[]) => string | null;
  cancelSubscription: (subscriptionId: string) => void;
  clearEvents: () => void;
  clearLog: () => void;
  fetchProfile: (pubkey: string) => Promise<ProfileMetadata | null>;
}

const NostrContext = createContext<NostrContextValue | null>(null);

export function NostrProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const wsRefs = useRef<Map<string, WebSocket>>(new Map());
  const profileCache = useRef<Map<string, ProfileMetadata>>(new Map());

  const callbacks: RelayCallbacks = {
    onEvent: (_, event) => dispatch({ type: 'ADD_EVENT', event }),
    onEose: (subId) =>
      dispatch({
        type: 'ADD_LOG',
        entry: {
          id: `eose_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          timestamp: Date.now(),
          direction: 'received',
          relayUrl: '',
          raw: `End of stored events for subscription: ${subId}`,
          messageType: 'EOSE',
        },
      }),
    onNotice: (message) =>
      dispatch({
        type: 'ADD_LOG',
        entry: {
          id: `notice_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          timestamp: Date.now(),
          direction: 'received',
          relayUrl: '',
          raw: `NOTICE: ${message}`,
          messageType: 'NOTICE',
        },
      }),
    onStatusChange: (url, status) => dispatch({ type: 'SET_RELAY_STATUS', url, status }),
    onLog: (entry) => dispatch({ type: 'ADD_LOG', entry }),
  };

  const connect = useCallback((url: string) => {
    if (wsRefs.current.has(url)) {
      const existing = wsRefs.current.get(url)!;
      if (existing.readyState === WebSocket.OPEN || existing.readyState === WebSocket.CONNECTING) {
        return;
      }
    }
    const ws = connectToRelay(url, callbacks);
    wsRefs.current.set(url, ws);
  }, []);

  const disconnect = useCallback((url: string) => {
    const ws = wsRefs.current.get(url);
    if (ws) {
      disconnectRelay(ws);
      wsRefs.current.delete(url);
    }
  }, []);

  const addRelay = useCallback((url: string) => {
    dispatch({ type: 'ADD_RELAY', url });
  }, []);

  const removeRelay = useCallback((url: string) => {
    disconnect(url);
    dispatch({ type: 'REMOVE_RELAY', url });
  }, [disconnect]);

  const setRelayUrl = useCallback((index: number, url: string) => {
    dispatch({ type: 'SET_RELAY_URL', index, url });
  }, []);

  const sendSubscription = useCallback((relayUrl: string, filters: NostrFilter[]): string | null => {
    const ws = wsRefs.current.get(relayUrl);
    if (!ws || ws.readyState !== WebSocket.OPEN) return null;
    const subId = relaySubscribe(ws, filters, relayUrl, (entry) => dispatch({ type: 'ADD_LOG', entry }));
    dispatch({
      type: 'ADD_SUBSCRIPTION',
      subscription: { id: subId, relayUrl, filters, active: true },
    });
    return subId;
  }, []);

  const cancelSubscription = useCallback((subscriptionId: string) => {
    for (const [url, ws] of wsRefs.current) {
      if (ws.readyState === WebSocket.OPEN) {
        closeSubscription(ws, subscriptionId, url, (entry) => dispatch({ type: 'ADD_LOG', entry }));
      }
    }
    dispatch({ type: 'REMOVE_SUBSCRIPTION', id: subscriptionId });
  }, []);

  const clearEvents = useCallback(() => dispatch({ type: 'CLEAR_EVENTS' }), []);
  const clearLog = useCallback(() => dispatch({ type: 'CLEAR_LOG' }), []);

  const fetchProfile = useCallback(async (pubkey: string): Promise<ProfileMetadata | null> => {
    // Check cache first
    const cached = profileCache.current.get(pubkey);
    if (cached) return cached;

    // Find a connected relay
    for (const [, ws] of wsRefs.current) {
      if (ws.readyState === WebSocket.OPEN) {
        const events = await fetchOneShot(ws, [{ kinds: [0], authors: [pubkey], limit: 1 }]);
        if (events.length > 0) {
          try {
            const meta = JSON.parse(events[0].content) as ProfileMetadata;
            profileCache.current.set(pubkey, meta);
            return meta;
          } catch {
            return null;
          }
        }
      }
    }
    return null;
  }, []);

  return (
    <NostrContext.Provider
      value={{
        state,
        connect,
        disconnect,
        addRelay,
        removeRelay,
        setRelayUrl,
        sendSubscription,
        cancelSubscription,
        clearEvents,
        clearLog,
        fetchProfile,
      }}
    >
      {children}
    </NostrContext.Provider>
  );
}

export function useNostr(): NostrContextValue {
  const ctx = useContext(NostrContext);
  if (!ctx) throw new Error('useNostr must be used within NostrProvider');
  return ctx;
}
