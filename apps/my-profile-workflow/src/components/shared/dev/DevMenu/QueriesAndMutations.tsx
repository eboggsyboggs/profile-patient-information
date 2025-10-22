import Select from '@athena/spark/Select';
import React from 'react';
import { useDevSettings } from '~shared/dev/DevSettings';
import Personas from '../../../../../msw/personas';
import { ErrorCode, errorCodes } from '../../../../../msw/personas/persona';
import styles from './DevMenu.module.scss';

const QueriesAndMutations = () => {
  const [{ devOnlyPersona, networkDelay }, setConfig] = useDevSettings();

  const handleDataSetChange = (operation: string, key: string) => {
    setConfig({
      devOnlyPersona: devOnlyPersona?.overrideConfig(operation, (oldConfig) => ({
        dataset: key,
        error: oldConfig.error,
      })),
    });
  };

  const handleErrorStateChange = (operation: string, error: ErrorCode) => {
    setConfig({
      devOnlyPersona: devOnlyPersona?.overrideConfig(operation, (oldConfig) => ({
        dataset: oldConfig.dataset,
        error,
      })),
    });
  };

  return (
    <>
      <label htmlFor="personas-select" className={styles.trayH4}>
        Personas
      </label>
      <Select
        onChange={(e) => {
          setConfig({
            devOnlyPersona: Personas.find((p) => p.name === e.target.value),
          });
        }}
        value={devOnlyPersona?.name || ''}
        options={Personas.map((p) => ({ text: p.name, value: p.name }))}
        id="personas-select"
      />
      <h4 className={styles.trayH4}>Custom Data</h4>
      <div className={styles.trayDataWrap}>
        <table>
          <thead>
            <tr>
              <th>Operation</th>
              <th>Data Set</th>
              <th>Error</th>
            </tr>
          </thead>
          <tbody>
            {devOnlyPersona?.configs.map((config) => (
              <tr key={config.operation}>
                <td>{config.operation}</td>
                <td>
                  <Select
                    onChange={(e) => {
                      handleDataSetChange(config.operation, e.target.value);
                    }}
                    value={config.dataset}
                    options={Object.entries(config.availableDataSets).map(([key]) => ({ text: key, value: key }))}
                  />
                </td>
                <td>
                  <Select
                    onChange={(e) => {
                      handleErrorStateChange(config.operation, e.target.value as ErrorCode);
                    }}
                    value={config.error}
                    options={[...errorCodes]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h4 className={styles.trayH4}>Delay</h4>
      <div>
        <label>
          Delay:
          <input
            type="range"
            id="delay"
            name="delay"
            min="0"
            max="10000"
            step="500"
            value={networkDelay}
            onChange={(e) => {
              setConfig({ networkDelay: parseInt(e.target.value || '0') });
            }}
          />
        </label>
        <div>{networkDelay} milliseconds</div>
      </div>
    </>
  );
};

export default QueriesAndMutations;
