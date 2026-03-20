import type { ConnectionStatus } from '../../types/nostr';
import { StatusLED } from './StatusLED';

interface RelaySlotProps {
  url: string;
  status: ConnectionStatus;
  onUrlChange: (url: string) => void;
  onToggle: () => void;
  onRemove: () => void;
}

export function RelaySlot({ url, status, onUrlChange, onToggle, onRemove }: RelaySlotProps) {
  const isOn = status === 'connected' || status === 'connecting';

  return (
    <div className="flex items-center gap-2">
      <StatusLED status={status} />
      <input
        value={url}
        onChange={(e) => onUrlChange(e.target.value)}
        placeholder="wss://relay.example.com"
        disabled={isOn}
        className="flex-1 min-w-0 rounded-md border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-mono shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:border-violet-500 focus:ring-violet-500 dark:focus:border-violet-400 dark:focus:ring-violet-400 disabled:opacity-60 disabled:cursor-not-allowed py-1.5 px-2.5"
      />

      {/* Toggle switch */}
      <button
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
          isOn ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${
            isOn ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>

      <button
        onClick={onRemove}
        className="p-1 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors rounded"
        title="Remove relay"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
