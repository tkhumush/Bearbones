// Field descriptions for education
export const fieldDescriptions: Record<string, string> = {
  id: 'SHA-256 hash of the serialized event — unique identifier',
  pubkey: "Author's public key (secp256k1, hex-encoded)",
  created_at: 'Unix timestamp (seconds since epoch) when event was created',
  kind: 'Event type number — determines how content is interpreted',
  tags: 'Array of arrays — references to other events, pubkeys, relays, etc.',
  content: 'The event payload — interpretation depends on the kind',
  sig: "Schnorr signature proving the event was created by the pubkey's owner",
};

// Kind descriptions
export const kindDescriptions: Record<number, string> = {
  0: 'Metadata (profile info)',
  1: 'Short Text Note',
  2: 'Relay List (deprecated)',
  3: 'Contacts / Following',
  4: 'Encrypted DM',
  5: 'Event Deletion',
  6: 'Repost',
  7: 'Reaction',
  10002: 'Relay List Metadata',
};

// JSON field colors (for both light & dark, these are vivid enough)
export const fieldColors: Record<string, { light: string; dark: string }> = {
  id: { light: '#0284c7', dark: '#38bdf8' },
  pubkey: { light: '#7c3aed', dark: '#a78bfa' },
  created_at: { light: '#d97706', dark: '#fbbf24' },
  kind: { light: '#059669', dark: '#34d399' },
  tags: { light: '#ea580c', dark: '#fb923c' },
  content: { light: '#374151', dark: '#e5e7eb' },
  sig: { light: '#9ca3af', dark: '#6b7280' },
};

// Message type colors
export const messageTypeColors: Record<string, string> = {
  REQ: '#10b981',
  EVENT: '#0ea5e9',
  CLOSE: '#f97316',
  EOSE: '#eab308',
  NOTICE: '#a855f7',
  OK: '#10b981',
  SYSTEM: '#6b7280',
  ERROR: '#ef4444',
};
