import React, { useEffect, useCallback, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import usePortal from 'react-useportal';

// Form
import { useForm, Controller } from 'react-hook-form';
import { useStateMachine } from 'little-state-machine';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';

// Header Control
import useHeaderContext from 'hooks/useHeaderContext';

// Components
import WizardButtons from 'components/WizardButtons';
import Dropdown from 'components/Dropdown';
import SetResult from 'components/SetResult';

// Update Action
import { updateAction } from 'utils/wizard';

// Theme

// Assets
import HeaderSplash from 'assets/images/headerSplash.png';

// Utils
import { scrollToTop } from 'helper/scrollHelper';

// Data
import { languageData, toSupportedLanguage } from 'data/lang';

// Styles
import Link from 'components/Link';
import {
  About,
  WelcomeContent,
  WelcomeStyledFormAlternative,
  DemoNote,
  DemoTitle,
  HeaderImageContainer,
  HeaderImage,
  LogoWhiteBG,
  BoldBlackText,
  BoldBlackTextPrivacy,
} from '../style';

const schema = Yup.object().shape({
  language: Yup.string().required(),
}).defined();

type Step2Type = Yup.InferType<typeof schema>;

const Step2 = (p: Wizard.StepProps) => {
  const { Portal } = usePortal({
    bindTo: document && document.getElementById('wizard-buttons') as HTMLDivElement,
  });
  const {
    state,
    actions,
  } = useStateMachine({ updateAction: updateAction(p.storeKey) });
  const {
    setDoGoBack,
    setType,
    setTitle,
  } = useHeaderContext();

  const { t, i18n } = useTranslation();
  // Also maps a language code saved by an earlier version, such as "kr"
  const initialLanguage = toSupportedLanguage(state?.[p.storeKey]?.language || i18n.language);

  // Hook Form
  const {
    control,
    formState,
    handleSubmit,
    watch,
    // setValue,
  } = useForm({
    defaultValues: { ...state?.[p.storeKey], language: initialLanguage },
    resolver: yupResolver(schema),
    mode: 'onChange',
  });
  const { isValid } = formState;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [activeStep, setActiveStep] = useState(true);

  const history = useHistory();

  const doBack = useCallback(() => {
    if (p.previousStep) {
      setActiveStep(false);
      history.push(p.previousStep);
    } else {
      history.goBack();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (values: Step2Type) => {
    if (values) {
      actions.updateAction(values);
      if (p.nextStep) {
        setActiveStep(false);
        history.push(p.nextStep);
      }
    }
  };

  useEffect(() => {
    scrollToTop();
    setDoGoBack(() => doBack);
    setType('nothing');
    setTitle('');
  }, [doBack, setDoGoBack, setTitle, setType]);

  const lang = watch('language');

  // i18n.ts sets <html lang> and the reading direction when the language changes
  React.useEffect(() => {
    if (lang) i18n.changeLanguage(lang);
  }, [i18n, lang]);

  return (
    <WelcomeStyledFormAlternative>
      <HeaderImageContainer>
        <HeaderImage
          src={HeaderSplash}
          alt=""
        />
        <LogoWhiteBG />
      </HeaderImageContainer>

      <DemoTitle>{t('main:title')}</DemoTitle>

      {/* Language */}
      <BoldBlackText as="label" htmlFor="language" style={{ display: 'block' }}>
        {t('main:selectYourLanguage')}
      </BoldBlackText>

      <Controller
        control={control}
        name="language"
        defaultValue={initialLanguage}
        render={({ onChange, value }) => (
          <Dropdown
            id="language"
            onChange={e => onChange(e.currentTarget.value)}
            value={value}
          >
            {
              languageData.map(({ code, label }) => (
                <option
                  key={code}
                  id={code}
                  value={code}
                  lang={code}
                >
                  {label}
                </option>
              ))
            }
          </Dropdown>
        )}
      />

      <DemoNote>
        <Trans i18nKey="main:demoNote" />
      </DemoNote>

      <SetResult />

      <WelcomeContent>
        <About>
          <summary>{t('main:aboutUsTitle')}</summary>
          <Trans i18nKey="main:virufyInfo" />
        </About>

        <BoldBlackTextPrivacy>
          <Link to="https://virufy.org/privacy_policy/" target="_blank">
            {t('main:privacyPolicy')}
          </Link>
        </BoldBlackTextPrivacy>

        {activeStep && (
          <Portal>
            <WizardButtons
              invert
              leftLabel={t('helpVirufy:nextButton')}
              leftHandler={handleSubmit(onSubmit)}
              leftDisabled={!isValid}
            />
          </Portal>
        )}
      </WelcomeContent>
    </WelcomeStyledFormAlternative>
  );
};

export default React.memo(Step2);
// export default Step2;