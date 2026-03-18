import { useState, useCallback } from 'react';
import styled from 'styled-components';
import { kindDescriptions } from '../../styles/theme';

const DialContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
`;

const DialLabel = styled.div`
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 8px;
  color: ${({ theme }) => theme.colors.amber};
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const DialOuter = styled.div`
  width: 100px;
  height: 100px;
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

const DialCenter = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 28px;
  color: ${({ theme }) => theme.colors.phosphorGreen};
  text-shadow: ${({ theme }) => theme.shadows.greenGlow};
`;

const DialIndicator = styled.div<{ $angle: number }>`
  position: absolute;
  width: 3px;
  height: 18px;
  background: ${({ theme }) => theme.colors.amber};
  top: 6px;
  left: 50%;
  transform-origin: bottom center;
  transform: translateX(-50%) rotate(${({ $angle }) => $angle}deg);
  border-radius: 2px;
  box-shadow: 0 0 6px ${({ theme }) => theme.colors.amber}80;
`;

const TickMark = styled.div<{ $angle: number; $active: boolean }>`
  position: absolute;
  width: 2px;
  height: 8px;
  background: ${({ $active, theme }) => ($active ? theme.colors.phosphorGreen : theme.colors.textDim)};
  top: 2px;
  left: 50%;
  transform-origin: 50% 48px;
  transform: translateX(-50%) rotate(${({ $angle }) => $angle}deg);
  border-radius: 1px;
`;

const KindDescription = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textDim};
  text-align: center;
  min-height: 20px;
`;

const kinds = [0, 1, 2, 3, 4, 5, 6, 7];
const angleRange = 270; // degrees of rotation range
const startAngle = -135; // start at bottom-left

interface KindDialProps {
  value: number;
  onChange: (kind: number) => void;
}

export function KindDial({ value, onChange }: KindDialProps) {
  const [isDragging, setIsDragging] = useState(false);

  const kindIndex = kinds.indexOf(value);
  const indicatorAngle = startAngle + (kindIndex / (kinds.length - 1)) * angleRange;

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI) + 90;
      const normalized = ((angle + 360) % 360);
      // Map the angle to a kind index
      const fraction = Math.max(0, Math.min(1, (normalized - (360 + startAngle) % 360) / angleRange));
      const idx = Math.round(fraction * (kinds.length - 1));
      const clampedIdx = Math.max(0, Math.min(kinds.length - 1, idx));
      onChange(kinds[clampedIdx]);
    },
    [onChange],
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const currentIdx = kinds.indexOf(value);
      const nextIdx = e.deltaY > 0
        ? Math.min(kinds.length - 1, currentIdx + 1)
        : Math.max(0, currentIdx - 1);
      onChange(kinds[nextIdx]);
    },
    [value, onChange],
  );

  return (
    <DialContainer>
      <DialLabel>Event Kind</DialLabel>
      <DialOuter
        onClick={handleClick}
        onWheel={handleWheel}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => isDragging && setIsDragging(false)}
      >
        {kinds.map((k, i) => (
          <TickMark
            key={k}
            $angle={startAngle + (i / (kinds.length - 1)) * angleRange}
            $active={k === value}
          />
        ))}
        <DialIndicator $angle={indicatorAngle} />
        <DialCenter>{value}</DialCenter>
      </DialOuter>
      <KindDescription>{kindDescriptions[value] || `Kind ${value}`}</KindDescription>
    </DialContainer>
  );
}
