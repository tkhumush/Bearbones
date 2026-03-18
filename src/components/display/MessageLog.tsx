import { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';
import { useNostr } from '../../context/NostrContext';

const LogContainer = styled.div<{ $expanded: boolean }>`
  background: ${({ theme }) => theme.colors.panelBg};
  border: 2px solid ${({ theme }) => theme.colors.panelBorderDim};
  border-radius: ${({ theme }) => theme.borderRadius.panel};
  display: flex;
  flex-direction: column;
  height: ${({ $expanded }) => ($expanded ? '200px' : '36px')};
  transition: height 0.3s ease;
  overflow: hidden;
`;

const LogHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 12px;
  cursor: pointer;
  user-select: none;
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.panelBorder} 0%,
    ${({ theme }) => theme.colors.panelBorderDim} 100%
  );
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 9px;
  color: ${({ theme }) => theme.colors.background};
  text-transform: uppercase;
  letter-spacing: 2px;
`;

const ToggleIcon = styled.span<{ $expanded: boolean }>`
  transform: rotate(${({ $expanded }) => ($expanded ? '180deg' : '0deg')});
  transition: transform 0.3s ease;
  display: inline-block;
`;

const LogScroll = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 6px 10px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 13px;
  line-height: 1.6;
`;

const LogLine = styled.div<{ $direction: string }>`
  display: flex;
  gap: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const Timestamp = styled.span`
  color: ${({ theme }) => theme.colors.textDim};
  flex-shrink: 0;
`;

const Direction = styled.span<{ $dir: string }>`
  color: ${({ $dir, theme }) =>
    $dir === 'sent' ? theme.colors.clientToRelay : theme.colors.relayToClient};
  flex-shrink: 0;
  font-weight: bold;
`;

const MsgType = styled.span<{ $type: string }>`
  color: ${({ $type, theme }) =>
    (theme.colors.messageType as Record<string, string>)[$type] || theme.colors.textPrimary};
  flex-shrink: 0;
  font-weight: bold;
`;

const MsgContent = styled.span`
  color: ${({ theme }) => theme.colors.textDim};
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ClearBtn = styled.button`
  color: ${({ theme }) => theme.colors.background};
  cursor: pointer;
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 8px;
  letter-spacing: 1px;

  &:hover {
    text-decoration: underline;
  }
`;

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
    <LogContainer $expanded={expanded}>
      <LogHeader onClick={() => setExpanded(!expanded)}>
        <span>
          Protocol Log ({state.log.length})
          <ToggleIcon $expanded={expanded}> ▼</ToggleIcon>
        </span>
        <ClearBtn
          onClick={(e) => {
            e.stopPropagation();
            clearLog();
          }}
        >
          Clear
        </ClearBtn>
      </LogHeader>
      {expanded && (
        <LogScroll ref={scrollRef}>
          {state.log.map((entry) => (
            <LogLine key={entry.id} $direction={entry.direction}>
              <Timestamp>
                {new Date(entry.timestamp).toLocaleTimeString()}
              </Timestamp>
              <Direction $dir={entry.direction}>
                {entry.direction === 'sent' ? '→' : '←'}
              </Direction>
              <MsgType $type={entry.messageType}>{entry.messageType}</MsgType>
              <MsgContent title={entry.raw}>
                {entry.raw.length > 200 ? `${entry.raw.slice(0, 200)}...` : entry.raw}
              </MsgContent>
            </LogLine>
          ))}
        </LogScroll>
      )}
    </LogContainer>
  );
}
