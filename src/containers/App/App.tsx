import React from 'react';
import loadable from '@loadable/component';
import { useTranslation } from 'react-i18next';
import { Switch, Route, Redirect } from 'react-router-dom';

// Components
import FullWidth from 'components/FullWidthDiv';
import Header, { HeaderContextProvider } from 'components/Header';
import FooterReportProblems from 'components/FooterReportProblems';
import FooterInstallAsApp from 'components/FooterInstallAsApp';

// Utils
import { shouldOpenAtRecording } from 'helper/micAccess';

// Styles
import { AppContainer } from './style';

const Message = ({ id }: { id: 'loading' | 'notFound' }) => {
  const { t } = useTranslation();
  return <div>{t(`main:${id}`)}</div>;
};

const AsyncLoad = loadable(({ container }: { container: string }) => import(`containers/${container}`), {
  fallback: <Message id="loading" />,
  cacheKey: ({ container }: { container: string }) => container,
});

const App = () => (
  <AppContainer>
    <HeaderContextProvider>
      <Header />
      <FullWidth style={{ flex: 1 }}>
        <Switch>
          <Route path="/welcome">
            <AsyncLoad key="Welcome" container="Welcome" />
          </Route>
          <Route path="/submit-steps">
            <AsyncLoad key="SubmitSteps" container="SubmitSteps" />
          </Route>
          <Redirect exact from="/" to={shouldOpenAtRecording() ? '/submit-steps/step-record/cough' : '/welcome'} />
          <Route>
            <Message id="notFound" />
          </Route>
        </Switch>
      </FullWidth>
      <FooterReportProblems />
      <FooterInstallAsApp />
    </HeaderContextProvider>
  </AppContainer>
);

export default App;
