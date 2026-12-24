import styled from 'styled-components';
import { colors } from 'theme';

export const MicRecorderContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;

  &[hidden] {
    display: none;
  }
`;

export const MicButtonsContainer = styled.div`
  display:flex;
  justify-content: space-between;
  gap: 24px;
  margin: auto;
`;

export const MicButtonWithText = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 96px;
`;

export const MicNote = styled.p`
  font-size: 18px;
  font-weight: 600;
  color: ${colors.darkBlack};
  margin-top: 8px;
  margin-bottom: 0px;
`;
export const MicRecorderButton = styled.button<{ disabled?: boolean; opacity?: boolean}>`
  background-color: ${colors.darkPurple};
  width: 76px;
  height: 76px;
  position: relative;
  border: none;
  border-radius: 50%;
  padding: 0;
  transition: background-color 0.25s;
  opacity: ${props => (props.disabled || props.opacity ? '0.4' : '1')};

  @supports not (-webkit-touch-callout: none) {
    /* CSS for other than iOS devices */
    -webkit-tap-highlight-color: transparent;
  }

  &:before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: transparent;
    z-index: 1;
    border-radius: 50%;
  }
`;

export const MicRecorderImage = styled.img`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  transition: opacity 0.25s;
`;

export const MicRecorderStartImage = styled(MicRecorderImage)`
  width: 36px;
  height: 36px;
`;

export const MicRecorderStopImage = styled(MicRecorderImage)`
  width: 22px;
  height: 22px;
`;

export const MicRecorderTimerContainer = styled.div`
  direction: ltr;
  min-width: 104px;
  height: 52px;
  font-size: 1.75rem;
  color: ${colors.darkPurple};
  font-weight: bold;
  font-family: 'Source Sans Pro', sans-serif;
  border: 2px solid ${colors.darkPurple};
  border-radius: 15px;
  display: flex; 
  align-items: center; 
  justify-content: center; 
  margin-bottom: 28px;

  @media screen and (${props => props.theme.breakpoints.tablet}) {
    margin-top: 22px;
  }
`;

export const MicRecorderTimerReleaseTextContainer = styled.div`
  font-size: 18px;
  line-height: 1.4;
  color: #B3261E;
  text-align: center;
  font-family: 'Source Sans Pro', sans-serif;
  display: flex; 
  margin-left: 20px;
  margin-right: 20px;
  margin-top:10px;
`;

export const MicRecorderTextP = styled.p<{ show?: boolean }>`
  visibility: ${props => (props.show ? 'flex' : 'hidden')};
`;
