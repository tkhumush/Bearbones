import styled from 'styled-components';

const PanelWrapper = styled.div`
  background: ${({ theme }) => theme.colors.panelBg};
  border: 2px solid ${({ theme }) => theme.colors.panelBorderDim};
  border-radius: ${({ theme }) => theme.borderRadius.panel};
  box-shadow: ${({ theme }) => theme.shadows.panelInset};
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const TitlePlate = styled.div`
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.panelBorder} 0%,
    ${({ theme }) => theme.colors.panelBorderDim} 100%
  );
  padding: 4px 16px;
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 9px;
  color: ${({ theme }) => theme.colors.background};
  text-transform: uppercase;
  letter-spacing: 2px;
  text-align: center;
  border-bottom: 1px solid ${({ theme }) => theme.colors.panelBorderDim};
  user-select: none;
`;

const Content = styled.div`
  padding: 12px;
  flex: 1;
  overflow: auto;
`;

interface PanelProps {
  title: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export function Panel({ title, children, style, className }: PanelProps) {
  return (
    <PanelWrapper style={style} className={className}>
      <TitlePlate>{title}</TitlePlate>
      <Content>{children}</Content>
    </PanelWrapper>
  );
}
