import { keyframes } from 'styled-components';

export const pulseGlow = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
`;

export const ledPulse = keyframes`
  0%, 100% { box-shadow: 0 0 6px currentColor, 0 0 12px currentColor; }
  50% { box-shadow: 0 0 3px currentColor, 0 0 6px currentColor; }
`;

export const scanLine = keyframes`
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100vh); }
`;

export const flicker = keyframes`
  0%, 100% { opacity: 1; }
  92% { opacity: 1; }
  93% { opacity: 0.8; }
  94% { opacity: 1; }
  96% { opacity: 0.9; }
  97% { opacity: 1; }
`;

export const slideIn = keyframes`
  from { transform: translateY(-10px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

export const glowPulse = keyframes`
  0%, 100% { text-shadow: 0 0 10px currentColor, 0 0 20px currentColor; }
  50% { text-shadow: 0 0 5px currentColor, 0 0 10px currentColor; }
`;
