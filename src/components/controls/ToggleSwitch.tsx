import styled from 'styled-components';

const SwitchContainer = styled.button<{ $on: boolean }>`
  width: 56px;
  height: 28px;
  border-radius: 14px;
  background: ${({ $on, theme }) =>
    $on
      ? `linear-gradient(180deg, ${theme.colors.phosphorGreen}40, ${theme.colors.phosphorGreen}20)`
      : `linear-gradient(180deg, #1a1a24, #0e0e16)`};
  border: 2px solid ${({ $on, theme }) =>
    $on ? theme.colors.phosphorGreen : theme.colors.panelBorderDim};
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;

  &:hover {
    border-color: ${({ theme }) => theme.colors.panelBorder};
  }
`;

const Thumb = styled.div<{ $on: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: ${({ $on, theme }) =>
    $on
      ? theme.colors.phosphorGreen
      : theme.colors.textDim};
  position: absolute;
  top: 2px;
  left: ${({ $on }) => ($on ? '30px' : '2px')};
  transition: left 0.2s ease, background 0.2s ease;
  box-shadow: ${({ $on }) =>
    $on ? '0 0 8px #39ff1480' : 'none'};
`;

interface ToggleSwitchProps {
  on: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function ToggleSwitch({ on, onToggle, disabled }: ToggleSwitchProps) {
  return (
    <SwitchContainer $on={on} onClick={onToggle} disabled={disabled}>
      <Thumb $on={on} />
    </SwitchContainer>
  );
}
