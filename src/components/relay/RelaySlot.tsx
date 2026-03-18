import styled from 'styled-components';
import type { ConnectionStatus } from '../../types/nostr';
import { StatusLED } from './StatusLED';
import { ToggleSwitch } from '../controls/ToggleSwitch';

const SlotRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.panelBorderDim}40;

  &:last-child {
    border-bottom: none;
  }
`;

const RelayInput = styled.input`
  flex: 1;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.phosphorGreen};
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.panelBorderDim};
  border-radius: 4px;
  padding: 6px 8px;
  text-shadow: 0 0 4px ${({ theme }) => theme.colors.phosphorGreen}30;
  min-width: 0;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textDim};
    text-shadow: none;
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.panelBorder};
  }
`;

const RemoveBtn = styled.button`
  font-size: 18px;
  color: ${({ theme }) => theme.colors.textDim};
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;

  &:hover {
    color: ${({ theme }) => theme.colors.disconnected};
  }
`;

interface RelaySlotProps {
  url: string;
  status: ConnectionStatus;
  onUrlChange: (url: string) => void;
  onToggle: () => void;
  onRemove: () => void;
}

export function RelaySlot({ url, status, onUrlChange, onToggle, onRemove }: RelaySlotProps) {
  const isOn = status === 'connected' || status === 'connecting';

  return (
    <SlotRow>
      <StatusLED status={status} />
      <RelayInput
        value={url}
        onChange={(e) => onUrlChange(e.target.value)}
        placeholder="wss://relay.example.com"
        disabled={isOn}
      />
      <ToggleSwitch on={isOn} onToggle={onToggle} />
      <RemoveBtn onClick={onRemove} title="Remove relay">&times;</RemoveBtn>
    </SlotRow>
  );
}
