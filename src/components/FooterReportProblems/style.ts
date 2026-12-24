import styled from 'styled-components';

export const FooterContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  text-decoration-line: underline;
  margin-top: 15px;

  margin-bottom: 43px;
  
  @media screen and (${props => props.theme.breakpoints.tablet}){
    margin-bottom: 80px;
  }

  > a {
    font-family: 'Source Sans Pro', sans-serif;
    font-style: normal;
    font-weight: 600;
    font-size: 18px;
    line-height: 1.4;

    color: ${props => props.theme.colors.darkPurple} !important;
  }
`;
