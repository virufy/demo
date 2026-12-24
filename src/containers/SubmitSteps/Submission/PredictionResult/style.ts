import styled from 'styled-components';

// Data
import type { SampleResult } from 'data/sampleResult';

// Dark enough on the card tint for WCAG AAA. The words carry the meaning, not the colour.
const outcomeColors = {
  negative: { text: '#0B5A34', tint: '#E9F6EF' },
  positive: { text: '#9B1C14', tint: '#FDEEEC' },
};

export const VirufyLogo = styled.img`
  width: 96px;
  height: auto;
  display: block;
  margin: 5px auto;

  @media screen and (${props => props.theme.breakpoints.tablet}){
    width: 120px;
  }
`;

export const PredictionResultContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
`;

export const ResultCard = styled.section<{ result: SampleResult }>`
  width: calc(100% - 40px);
  max-width: 520px;
  box-sizing: border-box;
  margin: 20px auto 0;
  padding: 24px 14px;
  border-radius: 22px;
  border: 3px solid ${({ result }) => outcomeColors[result].text};
  background: ${({ result }) => outcomeColors[result].tint};
  text-align: center;
`;

export const SampleLabel = styled.span`
  display: block;
  width: fit-content;
  max-width: 100%;
  margin: 0 auto 14px;
  padding: 8px 16px;
  border-radius: 10px;
  background: ${props => props.theme.colors.darkBlack};
  color: ${props => props.theme.colors.realWhite};
  font-family: 'Source Sans Pro', sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 1.3;
`;

export const Outcome = styled.h1<{ result: SampleResult }>`
  font-family: 'Open Sans', sans-serif;
  font-weight: bold;
  font-size: clamp(30px, 9.4vw, 40px); /* the longest word (Spanish, Portuguese, French) stays on one line */
  line-height: 1.25;
  color: ${({ result }) => outcomeColors[result].text};
  margin: 0 0 20px;
  overflow-wrap: break-word;
  outline: none;

  @media screen and (${props => props.theme.breakpoints.tablet}){
    font-size: 52px;
  }
`;

export const SampleNote = styled.p`
  font-family: 'Source Sans Pro', sans-serif;
  font-size: 20px;
  line-height: 1.45;
  text-wrap: balance;
  color: ${props => props.theme.colors.darkBlack};
  margin: 0;
`;

export const Advice = styled.p`
  max-width: 520px;
  font-family: 'Source Sans Pro', sans-serif;
  font-size: 18px;
  line-height: 1.5;
  color: ${props => props.theme.colors.darkBlack};
  text-align: center;
  margin: 20px 20px 28px;
`;
