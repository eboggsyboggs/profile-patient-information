import Button from '@athena/spark/Button';
import FormField from '@athena/spark/FormField';
import Input from '@athena/spark/Input';
import Textarea from '@athena/spark/Textarea';
import React, { useState } from 'react';
import { useDevSettings } from '~shared/dev/DevSettings';
import useWorkflowJWT from '~shared/stores/useWorkflowJWT';
import { ReloadProps } from './DevMenu';
import styles from './DevMenu.module.scss';
import Form from '@athena/spark/Form';

const DevTrayOverrides: React.FC<ReloadProps> = ({ onReload }) => {
  const { jwt, setJWT } = useWorkflowJWT();
  const [trayJWT, setTrayJWT] = useState(jwt);
  const [trayFinancialsWidgetUrl, setTrayFinancialsWidgetUrl] = useState('');
  const [config, setConfig] = useDevSettings();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trayJWT.length > 0) {
      setJWT(trayJWT);
    }

    setTrayJWT('');
    setConfig({
      devOnlyFinancialsWidgetUrlOverride: trayFinancialsWidgetUrl,
    });
    // reload the entire app so that all old state is cleared and all required network requests are re-executed
    onReload({ ...config, devOnlyFinancialsWidgetUrlOverride: trayFinancialsWidgetUrl });
    setTrayFinancialsWidgetUrl('');
  };

  return (
    <>
      <Form onSubmit={handleSubmit}>
        <label htmlFor="jwt-input">Workflow JWT</label>
        <Textarea
          value={trayJWT}
          onChange={(e) => {
            setTrayJWT(e.target.value);
          }}
          id="jwt-input"
        />
        <FormField
          value={trayFinancialsWidgetUrl}
          onChange={(e) => {
            setTrayFinancialsWidgetUrl(e.target.value);
          }}
          id="financial-widget-url"
          label="Set Financial Widget URL"
          inputAs={Input}
        />
        <Button type="submit">Reload</Button>
      </Form>
      <h4 className={styles.trayH4}>Current Values</h4>
      <table>
        <thead>
          <tr>
            <th>Setting</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>JWT</td>
            <td>{jwt.length <= 10 ? jwt : `${jwt.substring(0, 5)}...${jwt.substring(jwt.length - 5)}`}</td>
          </tr>
          <tr>
            <td>Financials Widget URL</td>
            <td>{config.devOnlyFinancialsWidgetUrlOverride}</td>
          </tr>
        </tbody>
      </table>
    </>
  );
};

export default DevTrayOverrides;
