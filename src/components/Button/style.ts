import styled from 'styled-components';
import { colors } from '../../theme';

export interface StyledButtonProps {
  disabled?: boolean;
  dark?: boolean;
  id?: string;
}

export const StyledButton = styled.button<StyledButtonProps>`
  min-height: 56px;
  padding: 12px 16px;
  border-radius: 15px; 
  font-family: 'Source Sans Pro', sans-serif; /* It could be removed if default on body changes */
  font-weight: bold;
  font-size: 20px;
  line-height: 1.3;
  width: 100%;

  ${({ dark, disabled }) => {
    const color = disabled ? colors.darkGray : colors.darkPurple;
    return dark ? `
    background-color: ${disabled ? colors.disabledGray : color};
    color: ${disabled ? color : colors.white};
    border: none;
  ` : `
    background-color: ${colors.white};
    color: ${color};
    border: 1px solid ${color};
  `;
  }}
`;
