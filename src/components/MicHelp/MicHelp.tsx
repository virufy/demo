import React from 'react';
import { useTranslation } from 'react-i18next';

// Components
import Button from 'components/Button';

// Utils
import { DEMO_ADDRESS, getMicSteps, MicProblem } from 'helper/micAccess';

// Styles
import {
  HelpCard, HelpTitle, HelpText, HelpSteps, HelpStep, HelpLink, HelpStill,
} from './style';

export interface MicFailure {
  kind: MicProblem;
  stillFailing: boolean; // "Try again" was tapped and did not help
}

interface MicHelpProps {
  failure: MicFailure;
  onRetry: () => void;
}

const MicHelp = ({ failure, onRetry }: MicHelpProps) => {
  const { kind: problem, stillFailing } = failure;
  const { t, i18n } = useTranslation();
  const card = React.useRef<HTMLElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);

  // Bring the message into view. The page slides in sideways, so only the vertical position is changed.
  React.useEffect(() => {
    title.current?.focus({ preventScroll: true });
    if (card.current) {
      const { top } = card.current.getBoundingClientRect();
      window.scrollTo({ top: Math.max(0, top + window.pageYOffset - 24), behavior: 'smooth' });
    }
  }, [failure]); // a new object after every attempt

  const button = t('recordingsIntroduction:retryButton');
  const steps = getMicSteps();

  return (
    <HelpCard ref={card}>
      <HelpTitle ref={title} tabIndex={-1}>{t(`micHelp:${problem}.title`)}</HelpTitle>
      {stillFailing && <HelpStill>{t('micHelp:still')}</HelpStill>}
      <HelpText>{t(`micHelp:${problem}.text`, { button })}</HelpText>
      {problem === 'page' && (
        <HelpLink href={`https://${DEMO_ADDRESS}/?lng=${i18n.language}`} target="_blank" rel="noopener noreferrer">
          <bdi>{DEMO_ADDRESS}</bdi>
        </HelpLink>
      )}
      {problem === 'blocked' && (
        <HelpSteps>
          <HelpStep>{t(`micHelp:steps.${steps}1`)}</HelpStep>
          <HelpStep>{t(`micHelp:steps.${steps}2`)}</HelpStep>
          <HelpStep>{t('micHelp:steps.last', { button })}</HelpStep>
        </HelpSteps>
      )}
      {problem === 'blocked' && stillFailing && <HelpText>{t('micHelp:device')}</HelpText>}
      <Button dark={problem !== 'page'} onClick={onRetry}>{button}</Button>
    </HelpCard>
  );
};

export default React.memo(MicHelp);
