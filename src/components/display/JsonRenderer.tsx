import { useState } from 'react';
import styled from 'styled-components';
import type { NostrEvent } from '../../types/nostr';
import { fieldDescriptions } from '../../styles/theme';

const JsonBlock = styled.div`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 15px;
  line-height: 1.5;
  white-space: pre;
`;

const Bracket = styled.span`
  color: ${({ theme }) => theme.colors.json.bracket};
`;

const Punct = styled.span`
  color: ${({ theme }) => theme.colors.json.punctuation};
`;

const FieldLine = styled.div<{ $indent: number }>`
  padding-left: ${({ $indent }) => $indent * 16}px;
  position: relative;

  &:hover {
    background: rgba(255, 255, 255, 0.03);
  }
`;

const Key = styled.span<{ $color: string }>`
  color: ${({ $color }) => $color};
  font-weight: bold;
`;

const Value = styled.span<{ $color: string }>`
  color: ${({ $color }) => $color};
`;

const Tooltip = styled.div`
  position: absolute;
  left: 100%;
  top: 0;
  margin-left: 12px;
  background: ${({ theme }) => theme.colors.backgroundLight};
  border: 1px solid ${({ theme }) => theme.colors.panelBorder};
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.amber};
  white-space: normal;
  max-width: 280px;
  z-index: 10;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
`;

const TagsToggle = styled.button`
  color: ${({ theme }) => theme.colors.json.tags};
  cursor: pointer;
  font-family: inherit;
  font-size: inherit;
  text-decoration: underline;
  text-decoration-style: dotted;

  &:hover {
    text-decoration-style: solid;
  }
`;

const fieldColors: Record<string, string> = {
  id: '#00ffff',
  pubkey: '#ff00ff',
  created_at: '#ffd700',
  kind: '#39ff14',
  tags: '#ff6b35',
  content: '#ffffff',
  sig: '#888888',
};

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
  const [hoveredField, setHoveredField] = useState<string | null>(null);
  const [tagsExpanded, setTagsExpanded] = useState(false);

  const renderField = (
    key: string,
    value: string | number | string[][],
    isLast: boolean,
  ) => {
    const color = fieldColors[key] || '#e0e0e0';
    let displayValue: React.ReactNode;

    if (key === 'tags') {
      if (!tagsExpanded) {
        displayValue = (
          <TagsToggle onClick={() => setTagsExpanded(true)}>
            [{(value as string[][]).length} tags - click to expand]
          </TagsToggle>
        );
      } else {
        displayValue = (
          <>
            <Bracket>[</Bracket>
            {(value as string[][]).map((tag, i) => (
              <FieldLine key={i} $indent={2}>
                <Value $color={color}>
                  ["{tag[0]}", {tag.slice(1).map((v, j) => (
                    <span key={j}>"{truncateHex(v)}"{j < tag.length - 2 ? ', ' : ''}</span>
                  ))}]
                </Value>
                {i < (value as string[][]).length - 1 && <Punct>,</Punct>}
              </FieldLine>
            ))}
            <FieldLine $indent={1}>
              <Bracket>]</Bracket>
              <TagsToggle onClick={() => setTagsExpanded(false)}> [collapse]</TagsToggle>
            </FieldLine>
          </>
        );
        return (
          <FieldLine
            key={key}
            $indent={1}
            onMouseEnter={() => setHoveredField(key)}
            onMouseLeave={() => setHoveredField(null)}
          >
            <Key $color={color}>"{key}"</Key>
            <Punct>: </Punct>
            {displayValue}
            {!isLast && <Punct>,</Punct>}
            {hoveredField === key && fieldDescriptions[key] && (
              <Tooltip>{fieldDescriptions[key]}</Tooltip>
            )}
          </FieldLine>
        );
      }
    } else if (key === 'sig' || key === 'id' || key === 'pubkey') {
      displayValue = (
        <Value $color={color} title={String(value)}>
          "{truncateHex(String(value))}"
        </Value>
      );
    } else if (key === 'created_at') {
      displayValue = (
        <Value $color={color} title={formatTimestamp(value as number)}>
          {String(value)} <Punct>// {formatTimestamp(value as number)}</Punct>
        </Value>
      );
    } else if (typeof value === 'number') {
      displayValue = <Value $color={color}>{value}</Value>;
    } else {
      const strVal = String(value);
      const display = strVal.length > 120 ? `${strVal.slice(0, 120)}...` : strVal;
      displayValue = <Value $color={color}>"{display}"</Value>;
    }

    return (
      <FieldLine
        key={key}
        $indent={1}
        onMouseEnter={() => setHoveredField(key)}
        onMouseLeave={() => setHoveredField(null)}
      >
        <Key $color={color}>"{key}"</Key>
        <Punct>: </Punct>
        {displayValue}
        {!isLast && <Punct>,</Punct>}
        {hoveredField === key && fieldDescriptions[key] && (
          <Tooltip>{fieldDescriptions[key]}</Tooltip>
        )}
      </FieldLine>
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
    <JsonBlock>
      <Bracket>{'{'}</Bracket>
      {fields.map(([key, val], i) => renderField(key, val, i === fields.length - 1))}
      <Bracket>{'}'}</Bracket>
    </JsonBlock>
  );
}
