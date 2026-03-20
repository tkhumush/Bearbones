import { useRef, useState } from 'react';
import { JsonRenderer } from './JsonRenderer';
import { EventDetail } from './EventDetail';
import { useNostr } from '../../context/NostrContext';
import { kindDescriptions } from '../../styles/theme';
import type { NostrEvent } from '../../types/nostr';

export function EventScreen() {
  const { state, clearEvents } = useNostr();
  const listRef = useRef<HTMLDivElement>(null);
  const [selectedEvent, setSelectedEvent] = useState<NostrEvent | null>(null);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 shrink-0">
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
          {state.events.length} event{state.events.length !== 1 ? 's' : ''} received
        </span>
        <button
          onClick={clearEvents}
          disabled={state.events.length === 0}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
          Clear
        </button>
      </div>

      {/* Event list */}
      {state.events.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 p-8">
          <svg className="w-12 h-12 mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.288 15.038a5.25 5.25 0 017.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 011.06 0z" />
          </svg>
          <p className="text-sm font-medium">No events received</p>
          <p className="text-xs mt-1 text-gray-400 dark:text-gray-600">
            Connect to a relay and hit Transmit to start
          </p>
        </div>
      ) : (
        <div ref={listRef} className="flex-1 overflow-y-auto">
          {state.events.map((event, i) => (
            <div
              key={`${event.id}-${i}`}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedEvent(event)}
              onKeyDown={(e) => { if (e.key === 'Enter') setSelectedEvent(event); }}
              className="w-full text-left border-b border-gray-100 dark:border-gray-800/50 px-4 py-3 hover:bg-violet-50/50 dark:hover:bg-violet-900/10 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    kind {event.kind}
                    <span className="ml-1 text-emerald-500 dark:text-emerald-400 font-normal">
                      {kindDescriptions[event.kind] ? `· ${kindDescriptions[event.kind]}` : ''}
                    </span>
                  </span>
                  <span className="text-xs text-violet-500 dark:text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                    Click to open The Meat
                  </span>
                </div>
                <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                  {new Date(event.created_at * 1000).toLocaleTimeString()}
                </span>
              </div>
              <JsonRenderer event={event} />
            </div>
          ))}
        </div>
      )}

      {/* The Meat: Event Detail Modal */}
      {selectedEvent && (
        <EventDetail event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}
