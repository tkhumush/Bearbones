import styled from 'styled-components';

type ButtonVariant = 'green' | 'red' | 'amber';

const variantColors: Record<ButtonVariant, { base: string; glow: string }> = {
  green: { base: '#39ff14', glow: '#39ff1460' },
  red: { base: '#ff3333', glow: '#ff333360' },
  amber: { base: '#ffb000', glow: '#ffb00060' },
};

const StyledButton = styled.button<{ $variant: ButtonVariant }>`
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 10px;
  letter-spacing: 2px;
  text-transform: uppercase;
  padding: 12px 24px;
  border-radius: ${({ theme }) => theme.borderRadius.button};
  border: 2px solid ${({ $variant }) => variantColors[$variant].base};
  color: ${({ $variant }) => variantColors[$variant].base};
  background: ${({ $variant }) => variantColors[$variant].base}15;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  position: relative;

  &:hover:not(:disabled) {
    background: ${({ $variant }) => variantColors[$variant].base}30;
    box-shadow: 0 0 15px ${({ $variant }) => variantColors[$variant].glow},
                0 0 30px ${({ $variant }) => variantColors[$variant].glow};
  }

  &:active:not(:disabled) {
    transform: translateY(2px);
    box-shadow: 0 0 8px ${({ $variant }) => variantColors[$variant].glow};
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

interface BigButtonProps {
  variant?: ButtonVariant;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

export function BigButton({ variant = 'green', children, onClick, disabled }: BigButtonProps) {
  return (
    <StyledButton $variant={variant} onClick={onClick} disabled={disabled}>
      {children}
    </StyledButton>
  );
}
