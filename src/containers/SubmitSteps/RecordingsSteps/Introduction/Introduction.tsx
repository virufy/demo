import React, { useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

// Form
import { SubmitSteps, useStateMachine } from 'little-state-machine';

// Header Control
import useHeaderContext from 'hooks/useHeaderContext';

// Utils
import { scrollToTop } from 'helper/scrollHelper';
import { updateAction } from 'utils/wizard';

// Images
import Record, { RecordType } from './Record';

// Styles
import {
  MainContainer,
  InstructionSubtitle,
  SocialDistancing,
  CoughLeft,
  InstructionBullets,
  BulletIndicator,
  DemoNote,
  InstructionContainer,
} from './style';

function getDefaultValue(state?: SubmitSteps, currentLogic?: 'recordYourCough'): RecordType {
  if (state && currentLogic && state[currentLogic]?.recordingFile?.size !== undefined) {
    return state[currentLogic] as RecordType;
  }

  return {
    recordingFile: null,
  };
}

const Introduction = ({
  previousStep,
  nextStep,
  otherSteps,
  metadata,
  storeKey,
}: Wizard.StepProps) => {
  const { state, actions } = useStateMachine({ updateAction: updateAction(storeKey) });

  // Hooks
  const {
    setDoGoBack, setTitle, setType, setSubtitle,
  } = useHeaderContext();
  const history = useHistory();
  const { t } = useTranslation();
  // Handlers
  const handleDoBack = React.useCallback(() => {
    if (previousStep) {
      history.push(previousStep);
    } else {
      history.goBack();
    }
  }, [history, previousStep]);


  const handleNext = React.useCallback(
    () => {
      if (nextStep) {
        // The recording is dropped here. The store is saved to localStorage, so nothing about it goes in;
        // this also clears what earlier versions left there.
        actions.updateAction({
          [metadata?.currentLogic]: {
            recordingFile: undefined,
            uploadedFile: undefined,
          },
        });
        history.push(nextStep, { from: 'step-record' });
      }
    },
    [nextStep, actions, metadata, history],
  );

  // Effects
  useEffect(() => {
    scrollToTop();
    setTitle(t('recordingsIntroduction:recordCough.header'));
    setDoGoBack(() => handleDoBack);
    setType('shapeUp');
    setSubtitle(t('recordingsIntroduction:recordCough.title'));
  }, [setTitle, setSubtitle, handleDoBack, setDoGoBack, t, setType]);

  return (
    <>
      <MainContainer>
        <DemoNote>{t('recordingsIntroduction:recordCough.demoNote')}</DemoNote>
        <InstructionContainer mt={40} mb={30}>
          <InstructionBullets>
            <BulletIndicator>1</BulletIndicator>
          </InstructionBullets>
          <InstructionSubtitle mt={0} textAlign="start" isBold>
            <Trans i18nKey="recordingsIntroduction:recordCough.intro1" />
          </InstructionSubtitle>
        </InstructionContainer>
        <SocialDistancing />
        <InstructionContainer mt={40} mb={40}>
          <InstructionBullets>
            <BulletIndicator>2</BulletIndicator>
          </InstructionBullets>
          <InstructionSubtitle mt={0} textAlign="start" isBold>
            <Trans i18nKey="recordingsIntroduction:recordCough.intro2" />
          </InstructionSubtitle>
        </InstructionContainer>
        <CoughLeft />
        <InstructionContainer mt={40} mb={0}>
          <InstructionBullets>
            <BulletIndicator>3</BulletIndicator>
          </InstructionBullets>
          <InstructionSubtitle mt={0} textAlign="start" isBold>
            <Trans i18nKey="recordingsIntroduction:recordCough.text" />
          </InstructionSubtitle>
        </InstructionContainer>
        <Record
          defaultValues={getDefaultValue(state?.[storeKey], metadata?.currentLogic)}
          onNext={handleNext}
          currentLogic={metadata?.currentLogic || ''}
          action={actions.updateAction}
        />
        <InstructionContainer mt={40} mb={40}>
          <InstructionBullets>
            <BulletIndicator>4</BulletIndicator>
          </InstructionBullets>
          <InstructionSubtitle mt={0} textAlign="start">
            <Trans i18nKey="recordingsRecord:textCount" />
          </InstructionSubtitle>
        </InstructionContainer>
      </MainContainer>
    </>
  );
};

export default React.memo(Introduction);
