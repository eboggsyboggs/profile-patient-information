import React, { createContext, useEffect, useState } from 'react';
import DevSettings, { DevConfig, isDev } from '~lib/dev';
import ContextMissingAlertWrapper from '~providers/util';
import { mockServiceWorker, startMsw } from '../../../../../msw/msw';

interface DevSettingsProps {
  defaultDevSettings: DevConfig;
}

const DevSettingsContext = createContext<[DevConfig, (newState: Partial<DevConfig>) => void] | null>(null);
DevSettingsContext.displayName = 'DevSettingsProvider';

const DevSettingsProvider: React.FC<React.PropsWithChildren<DevSettingsProps>> = ({ children, defaultDevSettings }) => {
  const [devSettingsState, setState] = useState(defaultDevSettings);
  const [loaded, setLoaded] = useState(false);

  const setDevSettingsState = (newState: Partial<DevConfig>) => {
    setState((state) => ({ ...state, ...newState }));
  };

  useEffect(() => {
    setLoaded(false);
    const startMSW = async () => {
      if (isDev && devSettingsState.useMocks) await startMsw();
      if (mockServiceWorker && !devSettingsState.useMocks) await mockServiceWorker.stop();
      setLoaded(true);
    };
    startMSW();
  }, [devSettingsState.useMocks]);

  return (
    <DevSettingsContext.Provider value={[devSettingsState, setDevSettingsState]}>
      {loaded && children}
    </DevSettingsContext.Provider>
  );
};

export const getDefaultDevConfig = (): DevConfig => {
  const params: URLSearchParams = new URLSearchParams(window.location.search);

  const useMocks = isDev && (DevSettings.useMocks || params.get('useMocks') === 'true');

  const defaultNetworkDelay = 0;
  const networkDelayParam = parseInt(params.get('networkDelay') ?? '');
  const networkDelay = isDev && Number.isInteger(networkDelayParam) ? networkDelayParam : defaultNetworkDelay;

  return {
    ...DevSettings,
    devOnlyFinancialsWidgetUrlOverride: process.env.FINANCIALS_BUNDLE || '',
    networkDelay,
    useMocks,
  };
};

export const useDevSettings = (): [DevConfig, (newState: Partial<DevConfig>) => void] =>
  ContextMissingAlertWrapper(DevSettingsContext, 'useDevSettings', 'DevSettingsProvider');

export default DevSettingsProvider;
