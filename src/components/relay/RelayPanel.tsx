import { useState } from 'react';
import { RelaySlot } from './RelaySlot';
import { useNostr } from '../../context/NostrContext';

export function RelayPanel() {
  const { state, connect, disconnect, addRelay, removeRelay, setRelayUrl } = useNostr();
  const [expanded, setExpanded] = useState(true);

  const handleToggle = (url: string, status: string) => {
    if (status === 'disconnected') {
      connect(url);
    } else {
      disconnect(url);
    }
  };

  const connectedCount = state.relays.filter(r => r.status === 'connected').length;

  return (
    <div className="px-4 pt-3 pb-0">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
      >
        <svg
          className={`w-4 h-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        Relays
        <span className="text-xs text-gray-400 dark:text-gray-500">
          {connectedCount}/{state.relays.length} connected
        </span>
      </button>

      {expanded && (
        <div className="mt-2 space-y-1.5">
          {state.relays.map((relay, i) => (
            <RelaySlot
              key={`${relay.url}-${i}`}
              url={relay.url}
              status={relay.status}
              onUrlChange={(url) => setRelayUrl(i, url)}
              onToggle={() => handleToggle(relay.url, relay.status)}
              onRemove={() => removeRelay(relay.url)}
            />
          ))}
          <button
            onClick={() => addRelay('wss://')}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/20 hover:bg-violet-100 dark:hover:bg-violet-900/40 border border-violet-200 dark:border-violet-800 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Relay
          </button>
        </div>
      )}
    </div>
  );
}
