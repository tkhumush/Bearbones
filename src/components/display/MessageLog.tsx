import { useRef, useEffect, useState } from 'react';
import { useNostr } from '../../context/NostrContext';
import { messageTypeColors } from '../../styles/theme';

export function MessageLog() {
  const { state, clearLog } = useNostr();
  const [expanded, setExpanded] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current && expanded) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.log.length, expanded]);

  return (
    <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
      >
        <span className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-300">
          <svg
            className={`w-4 h-4 transition-transform ${expanded ? 'rotate-90' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
          Protocol Log
          <span className="text-xs text-gray-400 dark:text-gray-500 font-normal">
            ({state.log.length})
          </span>
        </span>
        <span
          onClick={(e) => {
            e.stopPropagation();
            clearLog();
          }}
          className="text-xs text-gray-400 hover:text-red-500 dark:hover:text-red-400 cursor-pointer transition-colors"
        >
          Clear
        </span>
      </button>

      {/* Log content */}
      {expanded && (
        <div
          ref={scrollRef}
          className="h-44 overflow-y-auto px-4 pb-2 font-mono text-xs leading-relaxed border-t border-gray-100 dark:border-gray-800"
        >
          {state.log.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-600 text-xs">
              No messages yet
            </div>
          ) : (
            state.log.map((entry) => (
              <div key={entry.id} className="flex gap-2 py-0.5 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 rounded">
                <span className="text-gray-400 dark:text-gray-600 shrink-0 tabular-nums">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
                <span
                  className="shrink-0 font-bold"
                  style={{ color: entry.direction === 'sent' ? '#10b981' : '#f59e0b' }}
                >
                  {entry.direction === 'sent' ? '→' : '←'}
                </span>
                <span
                  className="shrink-0 font-bold"
                  style={{ color: messageTypeColors[entry.messageType] || '#888' }}
                >
                  {entry.messageType}
                </span>
                <span
                  className="text-gray-500 dark:text-gray-400 truncate"
                  title={entry.raw}
                >
                  {entry.raw.length > 200 ? `${entry.raw.slice(0, 200)}...` : entry.raw}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
