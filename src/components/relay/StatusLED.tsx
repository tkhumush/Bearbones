import styled from 'styled-components';
import type { ConnectionStatus } from '../../types/nostr';
import { ledPulse } from '../../styles/animations';

const statusColors: Record<ConnectionStatus, string> = {
  connected: '#39ff14',
  connecting: '#ffb000',
  disconnected: '#ff3333',
};

const LEDDot = styled.div<{ $status: ConnectionStatus }>`
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${({ $status }) => statusColors[$status]};
  color: ${({ $status }) => statusColors[$status]};
  box-shadow: 0 0 6px currentColor, 0 0 12px currentColor;
  animation: ${({ $status }) => ($status === 'connected' ? ledPulse : 'none')} 2s ease-in-out infinite;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

interface StatusLEDProps {
  status: ConnectionStatus;
}

export function StatusLED({ status }: StatusLEDProps) {
  return <LEDDot $status={status} title={status} />;
}
