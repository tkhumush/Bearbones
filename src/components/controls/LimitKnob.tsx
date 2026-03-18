import { useCallback } from 'react';
import styled from 'styled-components';

const KnobContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
`;

const KnobLabel = styled.div`
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 8px;
  color: ${({ theme }) => theme.colors.amber};
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const KnobOuter = styled.div`
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #2a2a3a, #0e0e16);
  border: 3px solid ${({ theme }) => theme.colors.panelBorderDim};
  position: relative;
  cursor: pointer;
  user-select: none;

  &:hover {
    border-color: ${({ theme }) => theme.colors.panelBorder};
  }
`;

const KnobValue = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 22px;
  color: ${({ theme }) => theme.colors.amber};
  text-shadow: ${({ theme }) => theme.shadows.amberGlow};
`;

const KnobIndicator = styled.div<{ $angle: number }>`
  position: absolute;
  width: 2px;
  height: 14px;
  background: ${({ theme }) => theme.colors.phosphorGreen};
  top: 4px;
  left: 50%;
  transform-origin: bottom center;
  transform: translateX(-50%) rotate(${({ $angle }) => $angle}deg);
  border-radius: 1px;
  box-shadow: 0 0 4px ${({ theme }) => theme.colors.phosphorGreen}80;
`;

const limits = [5, 10, 25, 50, 100, 250, 500];
const angleRange = 270;
const startAngle = -135;

interface LimitKnobProps {
  value: number;
  onChange: (limit: number) => void;
}

export function LimitKnob({ value, onChange }: LimitKnobProps) {
  const idx = limits.indexOf(value);
  const angle = startAngle + (Math.max(0, idx) / (limits.length - 1)) * angleRange;

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const currentIdx = limits.indexOf(value);
      const nextIdx = e.deltaY > 0
        ? Math.min(limits.length - 1, currentIdx + 1)
        : Math.max(0, currentIdx - 1);
      onChange(limits[nextIdx]);
    },
    [value, onChange],
  );

  const handleClick = useCallback(() => {
    const currentIdx = limits.indexOf(value);
    const nextIdx = (currentIdx + 1) % limits.length;
    onChange(limits[nextIdx]);
  }, [value, onChange]);

  return (
    <KnobContainer>
      <KnobLabel>Limit</KnobLabel>
      <KnobOuter onWheel={handleWheel} onClick={handleClick}>
        <KnobIndicator $angle={angle} />
        <KnobValue>{value}</KnobValue>
      </KnobOuter>
    </KnobContainer>
  );
}
