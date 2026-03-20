import { useEffect, useState } from 'react';
import type { NostrEvent, ProfileMetadata } from '../../types/nostr';
import { useNostr } from '../../context/NostrContext';
import { fieldColors, fieldDescriptions, kindDescriptions } from '../../styles/theme';
import { useTheme } from '../../context/ThemeContext';
import { ContentRenderer, extractHashtags } from './ContentRenderer';

interface EventDetailProps {
  event: NostrEvent;
  onClose: () => void;
}

export function EventDetail({ event, onClose }: EventDetailProps) {
  const { fetchProfile } = useNostr();
  const { dark } = useTheme();
  const [profile, setProfile] = useState<ProfileMetadata | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    setLoadingProfile(true);
    fetchProfile(event.pubkey).then((p) => {
      setProfile(p);
      setLoadingProfile(false);
    });
  }, [event.pubkey, fetchProfile]);

  const hashtags = extractHashtags(event.content, event.tags);
  const displayName = profile?.display_name || profile?.name || truncateHex(event.pubkey);
  const timestamp = new Date(event.created_at * 1000);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-sm overflow-y-auto py-8 px-4">
      <div className="w-full max-w-6xl bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden animate-[slideUp_0.2s_ease]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/80">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">
              The Meat
            </span>
            <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              kind {event.kind} · {kindDescriptions[event.kind] || `Kind ${event.kind}`}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body: side-by-side */}
        <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-gray-200 dark:divide-gray-800">
          {/* Left: Rendered Event */}
          <div className="flex-1 p-6 min-w-0 overflow-auto max-h-[70vh]">
            {/* Profile section */}
            <div className="flex items-start gap-4 mb-6">
              {/* Avatar */}
              <div className="shrink-0">
                {loadingProfile ? (
                  <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
                ) : profile?.picture ? (
                  <img
                    src={profile.picture}
                    alt={displayName}
                    className="w-14 h-14 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 dark:text-violet-400 font-bold text-lg">
                    {(profile?.name || '?')[0]?.toUpperCase()}
                  </div>
                )}
              </div>

              {/* Name & meta */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-gray-900 dark:text-white text-base">
                    {displayName}
                  </span>
                  {profile?.nip05 && (
                    <span className="text-xs text-violet-600 dark:text-violet-400 font-mono">
                      {profile.nip05}
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5" title={event.pubkey}>
                  {truncateHex(event.pubkey, 24)}
                </div>
                {profile?.about && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                    {profile.about}
                  </p>
                )}
              </div>
            </div>

            {/* Banner image */}
            {profile?.banner && (
              <div className="mb-4 -mx-6 -mt-2">
                <img
                  src={profile.banner}
                  alt=""
                  className="w-full h-32 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}

            {/* Timestamp */}
            <div className="flex items-center gap-2 mb-4 text-xs text-gray-500 dark:text-gray-400">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <time dateTime={timestamp.toISOString()}>
                {timestamp.toLocaleString()} ({timestamp.toISOString()})
              </time>
            </div>

            {/* Rendered content */}
            <div className="mb-4">
              <ContentRenderer content={event.content} />
            </div>

            {/* Hashtags */}
            {hashtags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {hashtags.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Tags table */}
            {event.tags.length > 0 && (
              <div className="mt-4">
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Tags ({event.tags.length})
                </h4>
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <table className="w-full text-xs font-mono">
                    <tbody>
                      {event.tags.map((tag, i) => (
                        <tr key={i} className="border-b border-gray-100 dark:border-gray-800 last:border-b-0">
                          <td className="px-3 py-1.5 text-violet-600 dark:text-violet-400 font-semibold bg-gray-50 dark:bg-gray-800/50 w-16">
                            {tag[0]}
                          </td>
                          <td className="px-3 py-1.5 text-gray-700 dark:text-gray-300 break-all">
                            {tag.slice(1).join(', ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Event ID & Signature */}
            <div className="mt-4 space-y-2">
              <div className="text-xs">
                <span className="font-medium text-gray-500 dark:text-gray-400">Event ID: </span>
                <span className="font-mono text-gray-700 dark:text-gray-300 break-all">{event.id}</span>
              </div>
              <div className="text-xs">
                <span className="font-medium text-gray-500 dark:text-gray-400">Signature: </span>
                <span className="font-mono text-gray-500 dark:text-gray-500 break-all">{event.sig}</span>
              </div>
            </div>
          </div>

          {/* Right: Raw JSON */}
          <div className="lg:w-[440px] shrink-0 p-6 overflow-auto max-h-[70vh] bg-gray-50 dark:bg-gray-950/50">
            <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              Raw Event JSON
            </h4>
            <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-all">
              <span className="text-gray-400">{'{\n'}</span>
              {renderJsonField('id', event.id, dark)}
              {renderJsonField('pubkey', event.pubkey, dark)}
              {renderJsonField('created_at', event.created_at, dark)}
              {renderJsonField('kind', event.kind, dark)}
              {renderJsonTags(event.tags, dark)}
              {renderJsonField('content', event.content, dark)}
              {renderJsonField('sig', event.sig, dark, true)}
              <span className="text-gray-400">{'}'}</span>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

function truncateHex(val: string, maxLen = 16): string {
  if (val.length <= maxLen) return val;
  return `${val.slice(0, 8)}...${val.slice(-8)}`;
}

function renderJsonField(key: string, value: string | number, dark: boolean, isLast = false) {
  const fc = fieldColors[key];
  const color = fc ? (dark ? fc.dark : fc.light) : (dark ? '#e5e7eb' : '#374151');
  const desc = fieldDescriptions[key];

  let display: string;
  if (typeof value === 'number') {
    display = String(value);
  } else if ((key === 'id' || key === 'pubkey' || key === 'sig') && value.length > 32) {
    display = `"${value}"`;
  } else if (key === 'content' && value.length > 200) {
    display = `"${value.slice(0, 200)}..."`;
  } else {
    display = `"${value}"`;
  }

  return (
    <div className="pl-4 group relative" key={key}>
      <span className="font-semibold" style={{ color }}>"{key}"</span>
      <span className="text-gray-400">: </span>
      <span style={{ color }}>{display}</span>
      {!isLast && <span className="text-gray-400">,</span>}
      {desc && (
        <span className="hidden group-hover:inline ml-2 text-gray-400 dark:text-gray-600 text-[10px]">
          // {desc}
        </span>
      )}
      {'\n'}
    </div>
  );
}

function renderJsonTags(tags: string[][], dark: boolean) {
  const fc = fieldColors['tags'];
  const color = fc ? (dark ? fc.dark : fc.light) : '#f97316';

  return (
    <div className="pl-4" key="tags">
      <span className="font-semibold" style={{ color }}>"tags"</span>
      <span className="text-gray-400">: </span>
      <span className="text-gray-400">[</span>
      {tags.length === 0 ? (
        <span className="text-gray-400">]</span>
      ) : (
        <>
          {'\n'}
          {tags.map((tag, i) => (
            <div className="pl-8" key={i}>
              <span style={{ color }}>
                [{tag.map((v, j) => (
                  <span key={j}>
                    "{v.length > 40 ? `${v.slice(0, 20)}...${v.slice(-12)}` : v}"
                    {j < tag.length - 1 ? ', ' : ''}
                  </span>
                ))}]
              </span>
              {i < tags.length - 1 && <span className="text-gray-400">,</span>}
              {'\n'}
            </div>
          ))}
          <span className="pl-4 text-gray-400">]</span>
        </>
      )}
      <span className="text-gray-400">,</span>
      {'\n'}
    </div>
  );
}
