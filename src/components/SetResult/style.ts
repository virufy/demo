import styled from 'styled-components';

export const Fieldset = styled.fieldset`
  border: 0;
  padding: 0;
  max-width: 470px;
  margin: 28px 20px 0;
  text-align: start;

  @media screen and (${props => props.theme.breakpoints.tablet}){
    margin: 28px auto 0;
  }
`;

export const Legend = styled.legend`
  font-family: 'Biko', sans-serif;
  font-weight: 700;
  font-size: 18px;
  line-height: 1.3;
  color: ${props => props.theme.colors.mineShaft};
  margin-bottom: 12px;
`;

export const Option = styled.label<{ selected: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 12px 16px;
  margin-bottom: 10px;
  border-radius: 15px;
  border: 2px solid ${({ theme, selected }) => (selected ? theme.colors.darkPurple : '#767C88')};
  background-color: ${({ theme, selected }) => (selected ? theme.colors.purple_10 : theme.colors.realWhite)};
  color: ${props => props.theme.colors.darkBlack};
  font-family: 'Source Sans Pro', sans-serif;
  font-weight: 600;
  font-size: 18px;
  line-height: 1.3;
  cursor: pointer;

  input {
    appearance: auto;
    flex: none;
    width: 22px;
    height: 22px;
    margin: 0;
  }
`;
