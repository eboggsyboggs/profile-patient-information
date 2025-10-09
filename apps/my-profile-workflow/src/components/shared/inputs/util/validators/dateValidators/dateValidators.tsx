import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { t } from 'i18next';
import { convertDateToFHIR, convertDateToFieldFormat } from '~lib/format';

// Required for strict date validation in dayjs
dayjs.extend(customParseFormat);

export const DateErrors = {
  InvalidFormat: 'ENTER_VALID_DATE',
} as const;

// Enable strict validation by passing true as third argument
const isValidDate = (dateString: string): boolean => dayjs(dateString, 'MM-DD-YYYY', true).isValid();

export const dateValidator = (dateString: string): string =>
  isValidDate(convertDateToFieldFormat(dateString)) ? '' : t(DateErrors.InvalidFormat);

export const birthDateValidator = (birthDateString: string): string => {
  const maxAge = 125;
  const validYear = () => {
    const birthDate = new Date(convertDateToFHIR(convertDateToFieldFormat(birthDateString)));
    const birthYear = birthDate.getFullYear();
    const todaysDate = new Date();
    const thisYear = todaysDate.getFullYear();
    if (birthYear < thisYear - maxAge) return false;
    if (birthDate > todaysDate) return false;
    return true;
  };
  return isValidDate(birthDateString) && validYear() ? '' : t(DateErrors.InvalidFormat);
};
