export const theme = {
  colors: {
    // Base
    background: '#0a0a0f',
    backgroundLight: '#12121a',
    panelBg: '#0e0e16',
    panelBorder: '#c97d34',
    panelBorderDim: '#6b4420',

    // Primary accents
    phosphorGreen: '#39ff14',
    amber: '#ffb000',
    amberDim: '#8a6000',
    copper: '#c97d34',

    // Text
    textPrimary: '#e0e0e0',
    textDim: '#666666',
    textMono: '#39ff14',

    // Status
    connected: '#39ff14',
    disconnected: '#ff3333',
    connecting: '#ffb000',

    // JSON field colors (educational legend)
    json: {
      id: '#00ffff',
      pubkey: '#ff00ff',
      created_at: '#ffd700',
      kind: '#39ff14',
      tags: '#ff6b35',
      content: '#ffffff',
      sig: '#888888',
      bracket: '#555555',
      key: '#c97d34',
      string: '#e0e0e0',
      number: '#ffd700',
      punctuation: '#444444',
    },

    // Message direction
    clientToRelay: '#39ff14',
    relayToClient: '#ffb000',

    // Message types
    messageType: {
      REQ: '#39ff14',
      EVENT: '#00ffff',
      CLOSE: '#ff6b35',
      EOSE: '#ffd700',
      NOTICE: '#ff00ff',
      OK: '#39ff14',
    },
  },

  fonts: {
    mono: "'VT323', monospace",
    pixel: "'Press Start 2P', monospace",
  },

  shadows: {
    greenGlow: '0 0 10px #39ff1480, 0 0 20px #39ff1440',
    amberGlow: '0 0 10px #ffb00080, 0 0 20px #ffb00040',
    cyanGlow: '0 0 10px #00ffff80, 0 0 20px #00ffff40',
    redGlow: '0 0 10px #ff333380, 0 0 20px #ff333340',
    panelInset: 'inset 0 2px 8px rgba(0,0,0,0.6)',
  },

  borderRadius: {
    panel: '8px',
    button: '6px',
    led: '50%',
  },
} as const;

export type Theme = typeof theme;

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
