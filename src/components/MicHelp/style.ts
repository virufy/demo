import styled from 'styled-components';

export const HelpCard = styled.section`
  width: calc(100% - 40px);
  max-width: 520px;
  box-sizing: border-box;
  margin: 28px auto 0;
  padding: 22px 18px;
  border: 3px solid ${({ theme }) => theme.colors.darkPurple};
  border-radius: 22px;
  color: ${({ theme }) => theme.colors.darkBlack};
  font-family: 'Source Sans Pro', sans-serif;
  text-align: start;
`;

export const HelpTitle = styled.h2`
  margin: 0 0 12px;
  font-family: 'Open Sans', sans-serif;
  font-weight: bold;
  font-size: 26px;
  line-height: 1.3;
  text-wrap: balance;
  outline: none;
`;

export const HelpText = styled.p`
  margin: 0 0 18px;
  font-size: 20px;
  line-height: 1.45;
`;

export const HelpStill = styled(HelpText)`
  font-weight: 700;
`;

export const HelpSteps = styled.ol`
  margin: 0 0 18px;
  padding-inline-start: 28px;
`;

export const HelpStep = styled.li`
  margin-bottom: 10px;
  font-size: 20px;
  line-height: 1.45;
`;

export const HelpLink = styled.a`
  display: block;
  margin: 0 0 18px;
  padding: 13px 16px;
  border-radius: 15px;
  background-color: ${({ theme }) => theme.colors.darkPurple};
  color: ${({ theme }) => theme.colors.white};
  font-weight: bold;
  font-size: 20px;
  line-height: 1.3;
  text-align: center;

  &:hover {
    color: ${({ theme }) => theme.colors.white};
  }
`;
