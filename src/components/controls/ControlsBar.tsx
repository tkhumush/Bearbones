import { useState, useMemo } from 'react';
import { useNostr } from '../../context/NostrContext';
import { kindDescriptions } from '../../styles/theme';
import type { NostrFilter } from '../../types/nostr';

const kinds = [0, 1, 2, 3, 4, 5, 6, 7];
const limits = [5, 10, 25, 50, 100, 250, 500];

function formatRelativeTime(seconds: number): string {
  if (seconds === 0) return 'Now';
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function ControlsBar() {
  const { state, sendSubscription, cancelSubscription } = useNostr();
  const [kind, setKind] = useState(1);
  const [limit, setLimit] = useState(25);
  const [sinceAgo, setSinceAgo] = useState(3600);
  const [untilAgo, setUntilAgo] = useState(0);
  const [authors, setAuthors] = useState('');
  const [ids, setIds] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const connectedRelays = state.relays.filter(r => r.status === 'connected');

  const filter = useMemo((): NostrFilter => {
    const f: NostrFilter = { kinds: [kind], limit };
    const now = Math.floor(Date.now() / 1000);
    if (sinceAgo > 0) f.since = now - sinceAgo;
    if (untilAgo > 0) f.until = now - untilAgo;
    if (authors.trim()) {
      f.authors = authors.split(',').map(a => a.trim()).filter(Boolean);
    }
    if (ids.trim()) {
      f.ids = ids.split(',').map(i => i.trim()).filter(Boolean);
    }
    return f;
  }, [kind, limit, sinceAgo, untilAgo, authors, ids]);

  const previewMessage = JSON.stringify(['REQ', '<sub_id>', filter], null, 2);

  const handleTransmit = () => {
    for (const relay of connectedRelays) {
      sendSubscription(relay.url, [filter]);
    }
  };

  const handleCloseAll = () => {
    for (const sub of state.subscriptions) {
      cancelSubscription(sub.id);
    }
  };

  return (
    <div className="px-4 py-3 space-y-3">
      <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        Filters
      </h3>

      {/* Kind & Limit row */}
      <div className="flex gap-2">
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Kind
          </label>
          <select
            value={kind}
            onChange={e => setKind(Number(e.target.value))}
            className="w-full rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm shadow-sm focus:border-violet-500 focus:ring-violet-500 dark:focus:border-violet-400 dark:focus:ring-violet-400 py-1.5"
          >
            {kinds.map(k => (
              <option key={k} value={k}>
                {k} — {kindDescriptions[k] || `Kind ${k}`}
              </option>
            ))}
          </select>
        </div>
        <div className="w-20">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Limit
          </label>
          <select
            value={limit}
            onChange={e => setLimit(Number(e.target.value))}
            className="w-full rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm shadow-sm focus:border-violet-500 focus:ring-violet-500 dark:focus:border-violet-400 dark:focus:ring-violet-400 py-1.5"
          >
            {limits.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Since */}
      <div>
        <label className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          <span>Since</span>
          <span className="font-mono tabular-nums">{formatRelativeTime(sinceAgo)}</span>
        </label>
        <input
          type="range"
          min={0}
          max={604800}
          value={604800 - sinceAgo}
          onChange={e => setSinceAgo(604800 - Number(e.target.value))}
          className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-gray-200 dark:bg-gray-700 accent-violet-600"
        />
      </div>

      {/* Until */}
      <div>
        <label className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          <span>Until</span>
          <span className="font-mono tabular-nums">{formatRelativeTime(untilAgo)}</span>
        </label>
        <input
          type="range"
          min={0}
          max={86400}
          value={86400 - untilAgo}
          onChange={e => setUntilAgo(86400 - Number(e.target.value))}
          className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-gray-200 dark:bg-gray-700 accent-violet-600"
        />
      </div>

      {/* Authors */}
      <div>
        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          Authors (hex pubkeys)
        </label>
        <input
          type="text"
          value={authors}
          onChange={e => setAuthors(e.target.value)}
          placeholder="abc123..., def456..."
          className="w-full rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:border-violet-500 focus:ring-violet-500 dark:focus:border-violet-400 dark:focus:ring-violet-400 font-mono py-1.5"
        />
      </div>

      {/* IDs */}
      <div>
        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          Event IDs (hex)
        </label>
        <input
          type="text"
          value={ids}
          onChange={e => setIds(e.target.value)}
          placeholder="abc123..., def456..."
          className="w-full rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:border-violet-500 focus:ring-violet-500 dark:focus:border-violet-400 dark:focus:ring-violet-400 font-mono py-1.5"
        />
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={handleTransmit}
          disabled={connectedRelays.length === 0}
          className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-lg text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
          Transmit
        </button>
        <button
          onClick={handleCloseAll}
          disabled={state.subscriptions.length === 0}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Close
        </button>
      </div>

      {/* REQ Preview toggle */}
      <button
        onClick={() => setShowPreview(!showPreview)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
      >
        <svg className={`w-3 h-3 transition-transform ${showPreview ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        REQ Preview
      </button>

      {showPreview && (
        <pre className="p-2.5 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[10px] font-mono text-gray-600 dark:text-gray-300 overflow-x-auto max-h-28">
          {previewMessage}
        </pre>
      )}

      {/* Active subscriptions */}
      {state.subscriptions.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            {state.subscriptions.length} active sub{state.subscriptions.length > 1 ? 's' : ''}
          </span>
          {state.subscriptions.map(sub => (
            <div
              key={sub.id}
              className="flex items-center justify-between gap-2 px-2 py-1 text-xs font-mono rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            >
              <span className="flex items-center gap-1.5 min-w-0 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                {sub.id.slice(0, 16)}
              </span>
              <button
                onClick={() => cancelSubscription(sub.id)}
                className="text-emerald-500 hover:text-red-500 transition-colors shrink-0"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
