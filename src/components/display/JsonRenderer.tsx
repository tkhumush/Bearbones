import { useState } from 'react';
import type { NostrEvent } from '../../types/nostr';
import { fieldDescriptions, fieldColors } from '../../styles/theme';
import { useTheme } from '../../context/ThemeContext';

function truncateHex(val: string, maxLen = 16): string {
  if (val.length <= maxLen) return val;
  return `${val.slice(0, 8)}...${val.slice(-8)}`;
}

function formatTimestamp(ts: number): string {
  return new Date(ts * 1000).toISOString().replace('T', ' ').replace(/\.\d+Z/, ' UTC');
}

interface JsonRendererProps {
  event: NostrEvent;
}

export function JsonRenderer({ event }: JsonRendererProps) {
  const { dark } = useTheme();
  const [hoveredField, setHoveredField] = useState<string | null>(null);
  const [tagsExpanded, setTagsExpanded] = useState(false);

  const getColor = (field: string) => {
    const c = fieldColors[field];
    return c ? (dark ? c.dark : c.light) : (dark ? '#e5e7eb' : '#374151');
  };

  const renderField = (
    key: string,
    value: string | number | string[][],
    isLast: boolean,
  ) => {
    const color = getColor(key);
    let displayValue: React.ReactNode;

    if (key === 'tags') {
      if (!tagsExpanded) {
        displayValue = (
          <button
            onClick={() => setTagsExpanded(true)}
            className="underline decoration-dotted hover:decoration-solid cursor-pointer"
            style={{ color }}
          >
            [{(value as string[][]).length} tags — click to expand]
          </button>
        );
      } else {
        displayValue = (
          <>
            <span className="text-gray-400 dark:text-gray-500">[</span>
            {(value as string[][]).map((tag, i) => (
              <div key={i} className="pl-8" style={{ color }}>
                ["{tag[0]}", {tag.slice(1).map((v, j) => (
                  <span key={j}>"{truncateHex(v)}"{j < tag.length - 2 ? ', ' : ''}</span>
                ))}]
                {i < (value as string[][]).length - 1 && <span className="text-gray-400 dark:text-gray-500">,</span>}
              </div>
            ))}
            <div className="pl-4">
              <span className="text-gray-400 dark:text-gray-500">]</span>
              <button
                onClick={() => setTagsExpanded(false)}
                className="ml-2 text-xs underline decoration-dotted hover:decoration-solid text-gray-400 dark:text-gray-500 cursor-pointer"
              >
                [collapse]
              </button>
            </div>
          </>
        );
        return (
          <div
            key={key}
            className="pl-4 relative group"
            onMouseEnter={() => setHoveredField(key)}
            onMouseLeave={() => setHoveredField(null)}
          >
            <span className="font-semibold" style={{ color }}>"{key}"</span>
            <span className="text-gray-400 dark:text-gray-500">: </span>
            {displayValue}
            {!isLast && <span className="text-gray-400 dark:text-gray-500">,</span>}
            {hoveredField === key && fieldDescriptions[key] && (
              <div className="absolute left-full top-0 ml-3 z-10 px-3 py-2 text-xs rounded-lg shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 whitespace-normal max-w-64 pointer-events-none">
                {fieldDescriptions[key]}
              </div>
            )}
          </div>
        );
      }
    } else if (key === 'sig' || key === 'id' || key === 'pubkey') {
      displayValue = (
        <span style={{ color }} title={String(value)}>
          "{truncateHex(String(value))}"
        </span>
      );
    } else if (key === 'created_at') {
      displayValue = (
        <span style={{ color }} title={formatTimestamp(value as number)}>
          {String(value)}{' '}
          <span className="text-gray-400 dark:text-gray-500">
            // {formatTimestamp(value as number)}
          </span>
        </span>
      );
    } else if (typeof value === 'number') {
      displayValue = <span style={{ color }}>{value}</span>;
    } else {
      const strVal = String(value);
      const display = strVal.length > 120 ? `${strVal.slice(0, 120)}...` : strVal;
      displayValue = <span style={{ color }}>"{display}"</span>;
    }

    return (
      <div
        key={key}
        className="pl-4 relative group hover:bg-gray-50/50 dark:hover:bg-gray-800/30 rounded"
        onMouseEnter={() => setHoveredField(key)}
        onMouseLeave={() => setHoveredField(null)}
      >
        <span className="font-semibold" style={{ color }}>"{key}"</span>
        <span className="text-gray-400 dark:text-gray-500">: </span>
        {displayValue}
        {!isLast && <span className="text-gray-400 dark:text-gray-500">,</span>}
        {hoveredField === key && fieldDescriptions[key] && (
          <div className="absolute left-full top-0 ml-3 z-10 px-3 py-2 text-xs rounded-lg shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 whitespace-normal max-w-64 pointer-events-none">
            {fieldDescriptions[key]}
          </div>
        )}
      </div>
    );
  };

  const fields: [string, string | number | string[][]][] = [
    ['id', event.id],
    ['pubkey', event.pubkey],
    ['created_at', event.created_at],
    ['kind', event.kind],
    ['tags', event.tags],
    ['content', event.content],
    ['sig', event.sig],
  ];

  return (
    <div className="font-mono text-xs leading-relaxed whitespace-pre overflow-x-auto">
      <span className="text-gray-400 dark:text-gray-500">{'{'}</span>
      {fields.map(([key, val], i) => renderField(key, val, i === fields.length - 1))}
      <span className="text-gray-400 dark:text-gray-500">{'}'}</span>
    </div>
  );
}
