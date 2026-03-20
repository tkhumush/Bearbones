// NIP-01: Basic protocol types

export interface NostrEvent {
  id: string;
  pubkey: string;
  created_at: number;
  kind: number;
  tags: string[][];
  content: string;
  sig: string;
}

export interface NostrFilter {
  ids?: string[];
  authors?: string[];
  kinds?: number[];
  '#e'?: string[];
  '#p'?: string[];
  since?: number;
  until?: number;
  limit?: number;
}

// Client → Relay messages
export type ClientREQ = ['REQ', string, ...NostrFilter[]];
export type ClientEVENT = ['EVENT', NostrEvent];
export type ClientCLOSE = ['CLOSE', string];
export type ClientMessage = ClientREQ | ClientEVENT | ClientCLOSE;

// Relay → Client messages
export type RelayEVENT = ['EVENT', string, NostrEvent];
export type RelayEOSE = ['EOSE', string];
export type RelayNOTICE = ['NOTICE', string];
export type RelayOK = ['OK', string, boolean, string];
export type RelayMessage = RelayEVENT | RelayEOSE | RelayNOTICE | RelayOK;

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';

export interface RelayConnection {
  url: string;
  status: ConnectionStatus;
  ws: WebSocket | null;
}

export type MessageDirection = 'sent' | 'received';

export interface LogEntry {
  id: string;
  timestamp: number;
  direction: MessageDirection;
  relayUrl: string;
  raw: string;
  messageType: string;
}

export interface Subscription {
  id: string;
  relayUrl: string;
  filters: NostrFilter[];
  active: boolean;
}

export interface ProfileMetadata {
  name?: string;
  display_name?: string;
  picture?: string;
  about?: string;
  banner?: string;
  nip05?: string;
  lud16?: string;
}
