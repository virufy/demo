

import styled from 'styled-components';
import { ReactComponent as ArrowftSvg } from 'assets/icons/arrowLeft.svg';
import { ReactComponent as CloseX } from 'assets/icons/closeX.svg';

export type HeaderType = 'shapeDown' | 'noShape' | 'shapeUp' | 'nothing';

export const HeaderContainer = styled.div<{ backgroundType?: HeaderType; }>`
  align-items: center;
  justify-content: center;
  display: flex;
  padding-top: 1.3rem;
  position:relative;
  width: 100%;
  
  background-color: ${({ backgroundType }) => {
    switch (backgroundType) {
      case 'noShape':
        return '#FFF';
      case 'shapeDown':
        return 'rgba(53, 120, 222, 0.1)';
      case 'shapeUp':
      default:
        return 'rgba(53, 120, 222, 0.1)';
    }
  }};
  border-radius: ${({ backgroundType }) => {
    switch (backgroundType) {
      case 'noShape':
        return '0px';
      case 'shapeDown':
        return '0px';
      case 'shapeUp':
      default:
        return '0px 0px 70px 70px';
    }
  }};

  ${({ backgroundType }) => backgroundType === 'nothing' && `
    padding: 0;
  `}

  @media screen and (${props => props.theme.breakpoints.tablet}){
    padding-top: 1.3rem;
    background-color: #FFF;

    ${({ backgroundType }) => backgroundType === 'nothing' && `
      padding: 0;
    `}
  }
`;

export const TitleContainer = styled.div`
  display:flex;
  flex-direction: column;
  align-items: center;
  padding: 0 56px; /* room for the back button */
`;

export type LogoSize = 'regular' | 'big';

// Keep a minimal placeholder so other components importing LogoDemo won't break
export const LogoDemo = styled.img<{ size?: LogoSize }>`
  display: none;
`;

export const Subtitle = styled.h1<{ colorType?: HeaderType; pb?: number; mt?: number}>`
  font-family: ${({ colorType }) => {
    switch (colorType) {
      case 'shapeDown':
        return "'Biko', sans-serif";
      default:
        return "'Open Sans', sans-serif";
    }
  }};
  font-weight: 700;
  line-height: 1.1;
  margin: 0 auto;
  padding-bottom: ${({ pb }) => `${pb || 0}px`}};
  font-size: ${({ colorType }) => {
    switch (colorType) {
      case 'noShape':
        return '32px';
      case 'shapeDown':
        return '32px';
      case 'shapeUp':
      default:
        return '28px';
    }
  }};
  color: ${({ colorType }) => {
    switch (colorType) {
      case 'noShape':
        return '#393939';
      case 'shapeDown':
        return '#3578DE';
      case 'shapeUp':
      default:
        return '#393939';
    }
  }};
  text-align: center;
  margin-top: ${({ mt }) => `${mt || 14}px`}};
  
  @media screen and (${props => props.theme.breakpoints.tablet}){
    padding-top: 0;
  }
`;

export const Title = styled.h3<{ pb?: number;}>`
  font-family: 'Open Sans', sans-serif;
  font-size: 18px;
  font-weight: bold;
  line-height: 1.3;
  margin: 0 auto;
  color: ${props => props.theme.colors.darkPurple};
  text-align: center;
  padding-bottom: ${({ pb }) => `${pb || 0}px`}};

  @media screen and (${props => props.theme.breakpoints.tablet}){
    padding-top: 0;
  }
`;

export const ArrowLefContainer = styled.button`
  cursor: pointer;
  border: 0;
  background: none;
  width: 48px;
  height: 48px;
  position: absolute;
  left: 4px;
  top: 10px;

  html[dir="rtl"] & {
    left: auto;
    right: 4px;
    transform: scaleX(-1);
  }

  @media screen and (${props => props.theme.breakpoints.tablet}){
    > svg {
      width: 13.62px;
      height: 23.1px;
    }
  }
`;

export const ArrowLeft = styled(ArrowftSvg)`
  fill: ${props => props.theme.colors.darkPurple};
`;

export const CloseLeft = styled(CloseX)`
  fill: ${props => props.theme.colors.darkPurple};
`;