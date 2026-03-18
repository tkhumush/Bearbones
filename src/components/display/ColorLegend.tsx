import styled from 'styled-components';
import { Panel } from '../layout/Panel';
import { fieldDescriptions } from '../../styles/theme';

const LegendList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ColorSwatch = styled.div<{ $color: string }>`
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: ${({ $color }) => $color};
  box-shadow: 0 0 4px ${({ $color }) => $color}60;
  flex-shrink: 0;
`;

const FieldName = styled.span`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textPrimary};
  min-width: 80px;
`;

const FieldDesc = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textDim};
`;

const legendItems: { field: string; color: string }[] = [
  { field: 'id', color: '#00ffff' },
  { field: 'pubkey', color: '#ff00ff' },
  { field: 'created_at', color: '#ffd700' },
  { field: 'kind', color: '#39ff14' },
  { field: 'tags', color: '#ff6b35' },
  { field: 'content', color: '#ffffff' },
  { field: 'sig', color: '#888888' },
];

export function ColorLegend() {
  return (
    <Panel title="NIP-01 Event Fields">
      <LegendList>
        {legendItems.map(({ field, color }) => (
          <LegendItem key={field}>
            <ColorSwatch $color={color} />
            <FieldName>{field}</FieldName>
            <FieldDesc>{fieldDescriptions[field]}</FieldDesc>
          </LegendItem>
        ))}
      </LegendList>
    </Panel>
  );
}
