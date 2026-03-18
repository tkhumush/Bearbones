import styled from 'styled-components';

const SliderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
`;

const SliderLabel = styled.div`
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 8px;
  color: ${({ theme }) => theme.colors.amber};
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const SliderTrack = styled.input`
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.colors.panelBorderDim},
    ${({ theme }) => theme.colors.panelBorder}
  );
  cursor: pointer;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #4a4a5a, #2a2a3a);
    border: 2px solid ${({ theme }) => theme.colors.amber};
    box-shadow: 0 0 6px ${({ theme }) => theme.colors.amber}60;
    cursor: grab;
  }

  &::-webkit-slider-thumb:active {
    cursor: grabbing;
    box-shadow: 0 0 12px ${({ theme }) => theme.colors.amber}80;
  }

  &::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #4a4a5a, #2a2a3a);
    border: 2px solid ${({ theme }) => theme.colors.amber};
    box-shadow: 0 0 6px ${({ theme }) => theme.colors.amber}60;
    cursor: grab;
  }
`;

const TimeDisplay = styled.div`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textDim};
`;

function formatRelativeTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

interface TimeSliderProps {
  label: string;
  /** Seconds ago from now */
  value: number;
  onChange: (secondsAgo: number) => void;
  min?: number;
  max?: number;
}

export function TimeSlider({ label, value, onChange, min = 0, max = 86400 }: TimeSliderProps) {
  return (
    <SliderContainer>
      <SliderLabel>{label}</SliderLabel>
      <SliderTrack
        type="range"
        min={min}
        max={max}
        value={max - value}
        onChange={(e) => onChange(max - Number(e.target.value))}
      />
      <TimeDisplay>
        {value === 0 ? 'Now' : formatRelativeTime(value)}
      </TimeDisplay>
    </SliderContainer>
  );
}
