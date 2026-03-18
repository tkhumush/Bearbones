import styled from 'styled-components';

const InputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Label = styled.label`
  font-family: ${({ theme }) => theme.fonts.pixel};
  font-size: 8px;
  color: ${({ theme }) => theme.colors.amber};
  text-transform: uppercase;
  letter-spacing: 1px;
`;

const StyledInput = styled.input`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 16px;
  color: ${({ theme }) => theme.colors.phosphorGreen};
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.panelBorderDim};
  border-radius: 4px;
  padding: 8px 10px;
  width: 100%;
  caret-color: ${({ theme }) => theme.colors.phosphorGreen};
  text-shadow: 0 0 6px ${({ theme }) => theme.colors.phosphorGreen}40;

  &::placeholder {
    color: ${({ theme }) => theme.colors.textDim};
    text-shadow: none;
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.panelBorder};
    box-shadow: 0 0 8px ${({ theme }) => theme.colors.panelBorder}30;
  }
`;

interface TextInputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function TextInput({ label, value, onChange, placeholder }: TextInputProps) {
  return (
    <InputWrapper>
      {label && <Label>{label}</Label>}
      <StyledInput
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </InputWrapper>
  );
}
