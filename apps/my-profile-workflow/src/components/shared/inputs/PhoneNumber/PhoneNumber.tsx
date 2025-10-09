import React, { useState } from 'react';
import RequiredFormField, { RequiredFormFieldProps } from '~shared/inputs/RequiredFormField';
import { phoneNumberValidator } from '~shared/inputs/util/validators';

interface PhoneNumberProps extends RequiredFormFieldProps {
  setValue: (value: string) => void;
  setError: (error: string) => void;
}

const PhoneNumber: React.FC<PhoneNumberProps> = (props) => {
  const { setValue, setError, labelText, error, ...theseProps } = props;
  const [validateErrorValue, setValidateErrorValue] = useState('');

  const checkError = (val: string) => {
    const errorKey = val ? phoneNumberValidator(val) : '';
    setValidateErrorValue(errorKey);
    setError(errorKey);
  };

  return (
    <RequiredFormField
      {...theseProps}
      autoComplete="tel"
      error={error ? error : validateErrorValue}
      ariaLabel={labelText}
      label={labelText}
      mask={['(', /[1-9]/, /\d/, /\d/, ')', ' ', /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/]}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setValue(val);
        if (error || validateErrorValue) checkError(val);
      }}
      onBlur={(e) => checkError(e.target.value)}
    />
  );
};

export default PhoneNumber;
