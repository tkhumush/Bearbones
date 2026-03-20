import type { ReactNode } from 'react';

const IMAGE_REGEX = /https?:\/\/\S+\.(?:jpg|jpeg|png|gif|webp|svg)(?:\?\S*)?/gi;
const URL_REGEX = /https?:\/\/\S+/gi;
const HASHTAG_REGEX = /#(\w+)/g;
const NOSTR_MENTION_REGEX = /nostr:(npub|note|nevent|nprofile|naddr)[a-zA-Z0-9]+/g;

interface ContentRendererProps {
  content: string;
}

export function ContentRenderer({ content }: ContentRendererProps) {
  if (!content) return <span className="text-gray-400 dark:text-gray-500 italic">empty</span>;

  // Extract image URLs first
  const imageUrls = content.match(IMAGE_REGEX) || [];

  // Build rendered segments
  const segments: ReactNode[] = [];
  let remaining = content;
  let key = 0;

  // Combine all patterns for splitting
  const combinedPattern = new RegExp(
    `(${IMAGE_REGEX.source}|${NOSTR_MENTION_REGEX.source}|${HASHTAG_REGEX.source}|${URL_REGEX.source})`,
    'gi',
  );

  const parts = remaining.split(combinedPattern);

  for (const part of parts) {
    if (!part) continue;

    if (part.match(IMAGE_REGEX)) {
      // Skip images in text — they're rendered separately below
      continue;
    } else if (part.match(NOSTR_MENTION_REGEX)) {
      const short = part.length > 30 ? `${part.slice(0, 24)}...` : part;
      segments.push(
        <span
          key={key++}
          className="inline-flex items-center px-1.5 py-0.5 text-xs rounded bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 font-mono break-all"
          title={part}
        >
          @{short.replace('nostr:', '')}
        </span>,
      );
    } else if (part.match(/^#\w+$/)) {
      segments.push(
        <span
          key={key++}
          className="inline-flex items-center px-1.5 py-0.5 text-xs font-medium rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300"
        >
          {part}
        </span>,
      );
    } else if (part.match(URL_REGEX)) {
      segments.push(
        <a
          key={key++}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-600 dark:text-violet-400 hover:underline break-all"
        >
          {part.length > 60 ? `${part.slice(0, 55)}...` : part}
        </a>,
      );
    } else {
      segments.push(<span key={key++}>{part}</span>);
    }
  }

  return (
    <div className="space-y-3">
      {/* Text content */}
      <div className="text-sm leading-relaxed text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">
        {segments}
      </div>

      {/* Images */}
      {imageUrls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {imageUrls.map((url, i) => (
            <a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 hover:border-violet-400 dark:hover:border-violet-500 transition-colors"
            >
              <img
                src={url}
                alt=""
                className="max-w-sm max-h-64 object-cover"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** Extract hashtag strings from event tags (t-tags) and content */
export function extractHashtags(content: string, tags: string[][]): string[] {
  const fromTags = tags
    .filter(t => t[0] === 't')
    .map(t => t[1]);
  const fromContent = (content.match(HASHTAG_REGEX) || [])
    .map(h => h.slice(1));
  return [...new Set([...fromTags, ...fromContent])];
}
