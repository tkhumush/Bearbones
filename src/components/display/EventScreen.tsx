import { useRef, useEffect } from 'react';
import styled from 'styled-components';
import { Panel } from '../layout/Panel';
import { JsonRenderer } from './JsonRenderer';
import { BigButton } from '../controls/BigButton';
import { useNostr } from '../../context/NostrContext';
import { slideIn } from '../../styles/animations';

const ScreenContainer = styled.div`
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const CRTOverlay = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.08) 2px,
    rgba(0, 0, 0, 0.08) 4px
  );
  border-radius: ${({ theme }) => theme.borderRadius.panel};
`;

const EventList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
`;

const EventCard = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.colors.panelBorderDim}30;
  padding: 10px 4px;
  animation: ${slideIn} 0.3s ease;

  &:last-child {
    border-bottom: none;
  }
`;

const EventMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  font-size: 12px;
`;

const KindBadge = styled.span`
  background: ${({ theme }) => theme.colors.json.kind}20;
  color: ${({ theme }) => theme.colors.json.kind};
  padding: 2px 8px;
  border-radius: 3px;
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 8px;
`;

const EventTime = styled.span`
  color: ${({ theme }) => theme.colors.textDim};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 12px;
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.panelBorderDim}40;
`;

const EventCount = styled.span`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.amber};
`;

const EmptyState = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textDim};
  font-size: 16px;
  gap: 8px;
`;

const EmptyHint = styled.div`
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 9px;
  color: ${({ theme }) => theme.colors.panelBorderDim};
  text-align: center;
`;

export function EventScreen() {
  const { state, clearEvents } = useNostr();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [state.events.length]);

  return (
    <Panel title="Received Events" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <ScreenContainer>
        <CRTOverlay />
        {state.events.length === 0 ? (
          <EmptyState>
            <div>No events received</div>
            <EmptyHint>
              Connect to a relay and hit TRANSMIT to start receiving events
            </EmptyHint>
          </EmptyState>
        ) : (
          <EventList ref={listRef}>
            {state.events.map((event, i) => (
              <EventCard key={`${event.id}-${i}`}>
                <EventMeta>
                  <KindBadge>kind {event.kind}</KindBadge>
                  <EventTime>
                    {new Date(event.created_at * 1000).toLocaleTimeString()}
                  </EventTime>
                </EventMeta>
                <JsonRenderer event={event} />
              </EventCard>
            ))}
          </EventList>
        )}
      </ScreenContainer>
      <Toolbar>
        <EventCount>{state.events.length} events</EventCount>
        <BigButton variant="amber" onClick={clearEvents} disabled={state.events.length === 0}>
          Clear
        </BigButton>
      </Toolbar>
    </Panel>
  );
}
