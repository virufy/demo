import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

// Components
import Link from 'components/Link';

// Data
import { toSupportedLanguage } from 'data/lang';
import { reportProblemForm } from 'data/reportProblemForm';

// Styles
import { FooterContainer } from './style';

const FooterReportProblems = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();

  const form = (reportProblemForm as Record<string, string>)[toSupportedLanguage(i18n.language)] || reportProblemForm.en;

  if (location.pathname === '/welcome' || location.pathname === '/welcome/step-2') return null;

  return (
    <FooterContainer
      id="footer-report-problems"
    >
      <Link to={form} target="_blank">
        {t('footerReportProblems:message')}
      </Link>
    </FooterContainer>
  );
};

export default React.memo(FooterReportProblems);
