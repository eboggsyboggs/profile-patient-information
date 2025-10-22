import React from 'react';
import RequiredFormField, { RequiredFormFieldProps } from '~shared/inputs/RequiredFormField';
import { emailValidator } from '~shared/inputs/util/validators';

interface EmailProps extends RequiredFormFieldProps {
  setValue: (value: string) => void;
  setError: (error: string) => void;
}

const Email: React.FC<EmailProps> = (props) => {
  const { setValue, setError, labelText, error, ...theseProps } = props;

  const checkError = (val: string) => {
    setError(val ? emailValidator(val) : '');
  };

  return (
    <RequiredFormField
      {...theseProps}
      autoComplete="email"
      error={error}
      ariaLabel={labelText}
      label={labelText}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setValue(val);
        if (error) checkError(val);
      }}
      onBlur={(e) => checkError(e.target.value)}
    />
  );
};

export default Email;
