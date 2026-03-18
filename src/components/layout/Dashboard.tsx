import styled from 'styled-components';
import { RelayPanel } from '../relay/RelayPanel';
import { SubscriptionPanel } from '../controls/SubscriptionPanel';
import { EventScreen } from '../display/EventScreen';
import { ColorLegend } from '../display/ColorLegend';
import { MessageLog } from '../display/MessageLog';
import { NipBadge } from '../education/NipBadge';
import { glowPulse } from '../../styles/animations';

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: 300px 1fr 320px;
  grid-template-rows: auto 1fr auto;
  gap: 12px;
  height: 100%;
  padding: 12px;
  overflow: hidden;

  @media (max-width: 1100px) {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto 1fr auto auto;
    overflow-y: auto;
  }
`;

const Header = styled.header`
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
`;

const Title = styled.h1`
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.phosphorGreen};
  letter-spacing: 4px;
  text-transform: uppercase;
  animation: ${glowPulse} 3s ease-in-out infinite;
`;

const Subtitle = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textDim};
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
`;

const CenterColumn = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
`;

const RightColumn = styled.div`
  overflow-y: auto;
`;

const BottomRow = styled.div`
  grid-column: 1 / -1;
`;

export function Dashboard() {
  return (
    <DashboardGrid>
      <Header>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Title>Bearbones</Title>
          <NipBadge nip={1} label="Base Protocol" />
        </div>
        <Subtitle>Nostr Protocol Explorer</Subtitle>
      </Header>

      <LeftColumn>
        <RelayPanel />
        <ColorLegend />
      </LeftColumn>

      <CenterColumn>
        <EventScreen />
      </CenterColumn>

      <RightColumn>
        <SubscriptionPanel />
      </RightColumn>

      <BottomRow>
        <MessageLog />
      </BottomRow>
    </DashboardGrid>
  );
}
