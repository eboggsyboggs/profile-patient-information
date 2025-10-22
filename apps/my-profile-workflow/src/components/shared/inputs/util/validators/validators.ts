import { t } from 'i18next';

export type Validator = (value: string | number) => string;

const Errors = {
  BelowMinValue: 'BELOW_MIN_VALUE',
  ExceedsMaxCharLimit: 'EXCEEDS_MAX_CHAR_LIMIT',
  ExceedsMaxValue: 'EXCEEDS_MAX_VALUE',
  InvalidFormat: 'INVALID_FORMAT',
} as const;

export const patternValidator = (value: string, pattern: string): string => {
  const regex = new RegExp(pattern);
  if (!regex.test(value)) {
    return t(Errors.InvalidFormat);
  }
  return '';
};

export const maxLengthValidator = (value: string, maxLength: number): string =>
  value?.length > maxLength ? t(Errors.ExceedsMaxCharLimit, { maxLength }) : '';

export const maxValidator = (value: string, maxValue: number): string =>
  +value > maxValue ? t(Errors.ExceedsMaxValue, { maxValue }) : '';

export const minValidator = (value: string, minValue: number): string =>
  +value < minValue ? t(Errors.BelowMinValue, { minValue }) : '';
