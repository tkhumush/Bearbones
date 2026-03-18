import styled from 'styled-components';

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 8px;
  padding: 3px 8px;
  border-radius: 3px;
  background: ${({ theme }) => theme.colors.amber}20;
  color: ${({ theme }) => theme.colors.amber};
  border: 1px solid ${({ theme }) => theme.colors.amber}40;
  letter-spacing: 1px;
  text-transform: uppercase;
`;

interface NipBadgeProps {
  nip: number;
  label?: string;
}

export function NipBadge({ nip, label }: NipBadgeProps) {
  return (
    <Badge>
      NIP-{String(nip).padStart(2, '0')}
      {label && ` · ${label}`}
    </Badge>
  );
}
