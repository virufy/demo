import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import usePortal from 'react-useportal';
import { useHistory } from 'react-router-dom';

// Header Control
import useHeaderContext from 'hooks/useHeaderContext';

// Utils
import { scrollToTop } from 'helper/scrollHelper';

// Data
import { clearSampleResult, getSampleResult } from 'data/sampleResult';

// Styles
import WizardButtons from 'components/WizardButtons';
import virufyLogo from 'assets/virufyLogo.png';
import {
  Advice,
  Outcome,
  PredictionResultContainer,
  ResultCard,
  SampleLabel,
  SampleNote,
  VirufyLogo,
} from './style';

// Shows the sample picked on the first screen. No audio is analysed, so the demo label is part of the
// heading, right above the outcome, and there is no "processing" step that would suggest a measurement.
const PredictionResult = () => {
  // Hooks
  const {
    setDoGoBack, setTitle, setSubtitle, setType,
  } = useHeaderContext();
  const { t } = useTranslation();
  const { Portal } = usePortal({
    bindTo: document && document.getElementById('wizard-buttons') as HTMLDivElement,
  });
  const history = useHistory();

  // Refs
  const heading = React.useRef<HTMLHeadingElement>(null);

  // States
  const [sample] = React.useState(getSampleResult);

  // Effects
  React.useEffect(() => {
    scrollToTop();
    setTitle('');
    setSubtitle('');
    setDoGoBack(() => {});
    setType('noShape');
    heading.current?.focus({ preventScroll: true }); // screen readers read the result out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReturnMain = React.useCallback(() => {
    clearSampleResult(); // the next visitor starts from the default sample
    history.replace('/welcome');
  }, [history]);

  return (
    <>
      <PredictionResultContainer>
        <VirufyLogo src={virufyLogo} alt="Virufy" />
        <ResultCard result={sample}>
          <Outcome result={sample} ref={heading} tabIndex={-1}>
            <SampleLabel>{t('predictionResult:result')}</SampleLabel>
            {' '}
            {t(sample === 'positive' ? 'predictionResult:likelyPositive' : 'predictionResult:likelyNegative')}
          </Outcome>
          <SampleNote>
            <Trans i18nKey="predictionResult:sampleNote" />
          </SampleNote>
        </ResultCard>
        <Advice>{t('predictionResult:advice')}</Advice>
      </PredictionResultContainer>
      <Portal>
        <WizardButtons
          invert
          leftLabel={t('predictionResult:returnHome')}
          leftHandler={handleReturnMain}
        />
      </Portal>
    </>
  );
};

export default React.memo(PredictionResult);
