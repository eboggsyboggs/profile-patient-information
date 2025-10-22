import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import RequiredFormField, { RequiredFormFieldProps } from '~shared/inputs/RequiredFormField/RequiredFormField';

export interface DateProps extends RequiredFormFieldProps {
  setValue: (value: string) => void;
  setError?: (error: string) => void;
  validator: (value: string) => string;
}

const Date: React.FC<DateProps> = (props) => {
  const { setValue, setError, labelText, validator, error, ...theseProps } = props;
  const [validateErrorValue, setValidateErrorValue] = useState('');
  const { t } = useTranslation();

  const checkError = (val: string) => {
    const errorValue = val ? validator(val) : '';
    setValidateErrorValue(errorValue);
    if (setError) {
      setError(errorValue);
    }
  };

  useEffect(() => {
    if (error === '') {
      setValidateErrorValue('');
    }
  }, [error]);

  return (
    <RequiredFormField
      {...theseProps}
      error={error ? error : validateErrorValue}
      ariaLabel={labelText}
      label={labelText}
      mask={[/\d/, /\d/, '-', /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/]}
      placeholder={t('MM-DD-YYYY')}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setValue(val);
        if (error || validateErrorValue) checkError(val);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          checkError(e.currentTarget.value);
        }
      }}
      onBlur={(e) => checkError(e.target.value)}
    />
  );
};

export default Date;
