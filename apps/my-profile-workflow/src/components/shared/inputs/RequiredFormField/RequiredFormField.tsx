import FormField, { FormFieldProps } from '@athena/spark/FormField';
import cx from 'classnames';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MaskedInputProps } from 'react-text-mask';
import MaskedInput from '~shared/inputs/MaskedInput';
import { REQUIRED_MARKER } from '~workflows/PatientInfo/constants';
import styles from './RequiredFormField.module.scss';
import { getForgeMultiselectValue, isForgeMultiselectEvent } from './util';

export interface RequiredFormFieldProps extends FormFieldProps {
  mask?: MaskedInputProps['mask'];
  hideRequiredMarker?: boolean;
  ariaLabel: string;
}

const RequiredFormField: React.FC<RequiredFormFieldProps> = (props) => {
  const { value, required, onBlur, onChange, error, mask, label, className } = props;
  const { hideRequiredMarker, capture, ariaLabel, ...theseProps } = props;
  const [requiredError, setRequiredError] = useState('');
  const { t } = useTranslation();
  let errorText = '';

  // If an error is passed by a rendering component, use it
  // otherwise, figure out whether to show our own
  if (error) {
    errorText = error;
  } else if (required && !value?.length) {
    errorText = requiredError;
  }

  const requiredErrorText = ariaLabel ? t('REQUIRED_FIELD_SPECIFIC', { field: ariaLabel }) : t('REQUIRED_FIELD');

  const checkRequiredError = (val: string | boolean) => {
    setRequiredError(!val ? requiredErrorText : '');
  };

  const getValueByType = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isForgeMultiselectEvent(e)) {
      // Special case for components using Forge Multiselect under the hood, which has several wonky issues
      return getForgeMultiselectValue(e);
    }

    switch (e.target.type) {
      case 'radio':
        return value;
      case 'checkbox':
        return e.target.checked;
      default:
        return e.target.value;
    }
  };

  const requiredOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valToCheck = getValueByType(e);
    checkRequiredError(valToCheck);
    if (onChange) onChange(e);
  };

  const requiredOnBlur = (e: React.FocusEvent<HTMLInputElement, Element>) => {
    const valToCheck = getValueByType(e);
    checkRequiredError(valToCheck);
    if (onBlur) onBlur(e);
  };

  if (mask) {
    return (
      <MaskedInput
        {...theseProps}
        // Removing this gives the error:
        // Type 'string' is not assignable to type 'boolean | "user" | "environment" | undefined'.
        capture={typeof capture === 'string' ? !!capture : capture}
        className={cx(styles.marginBottom, className)}
        aria-label={ariaLabel + (errorText ? `, ${errorText}` : '')}
        label={label}
        mask={mask as MaskedInputProps['mask']}
        onChange={requiredOnChange}
        onBlur={requiredOnBlur}
        error={errorText}
      />
    );
  }

  return (
    <FormField
      {...theseProps}
      className={cx(styles.marginBottom, className)}
      aria-label={ariaLabel ? ariaLabel + (errorText ? `, ${errorText}` : '') : undefined}
      label={label}
      onChange={requiredOnChange}
      onBlur={requiredOnBlur}
      error={errorText}
      errorAlwaysBelow
      requiredLabelText={REQUIRED_MARKER}
    />
  );
};

export default RequiredFormField;
