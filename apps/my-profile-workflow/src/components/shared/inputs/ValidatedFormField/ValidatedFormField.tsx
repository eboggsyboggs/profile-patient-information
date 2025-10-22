import React, { useState } from 'react';
import { Validator } from '~shared/inputs/util/validators';
import RequiredFormField, { RequiredFormFieldProps } from '../RequiredFormField';

export interface ValidatedFormFieldProps extends RequiredFormFieldProps {
  validator: Validator;
}

const ValidatedFormField = (props: ValidatedFormFieldProps) => {
  const { error, validator, ...rest } = props;
  const [validationError, setValidationError] = useState('');

  const checkError = (val: string) => {
    setValidationError(val ? validator(val) : '');
  };

  return (
    <RequiredFormField
      {...rest}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (validationError) checkError(val);
        if (props.onChange) props.onChange(e);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          checkError(e.currentTarget.value);
        }
        if (props.onKeyDown && typeof props.onKeyDown === 'function') {
          props.onKeyDown(e);
        }
      }}
      onBlur={(e) => {
        checkError(e.target.value);
        if (props.onBlur) props.onBlur(e);
      }}
      error={error ? error : validationError}
    />
  );
};

export default ValidatedFormField;
