import { t } from 'i18next';

const validFormat = (candidate: string): boolean => {
  // Original phone number validation before CHCI-401
  // https://stackoverflow.com/a/16702965
  const phoneNumberReg = /^\s*(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\s*$/;
  if (!phoneNumberReg.test(candidate)) return false;

  // Needs to match MDP validation logic in order to avoid surprise request failures
  // Conditions from /perllib/Athena/PatientCycle/Messaging/Utils.pm > IsValidPhone sub

  // Avoid mutation with slice and strip non-numbers
  const numberOnly: string = candidate.slice().replace(new RegExp(/\D/, 'g'), '');
  const areaCode = numberOnly.substring(0, 3);
  const localPrefix = numberOnly.substring(3, 6);
  const localSuffix = numberOnly.substring(6);

  if (numberOnly.length !== 10) return false;

  if (areaCode.startsWith('0') || areaCode.startsWith('1')) return false;
  if (areaCode.endsWith('11')) return false;
  if (areaCode === '555') return false;

  if (localPrefix.startsWith('0') || localPrefix.startsWith('1')) return false;

  // If localPrefix is 555, localSuffix cannot be in the range 0100 to 0199 inclusive
  if (localPrefix === '555' && localSuffix.startsWith('01')) return false;
  // It also can't be 555-1212
  if (localPrefix === '555' && localSuffix === '1212') return false;

  const invalidNumbers: string[] = [
    '0000000000',
    '1111111111',
    '2222222222',
    '3333333333',
    '4444444444',
    '5555555555',
    '6666666666',
    '7777777777',
    '8888888888',
    '9999999999',
    '1234567890',
  ];

  if (invalidNumbers.includes(numberOnly)) return false;

  return true;
};

export const PhoneNumberErrors = {
  InvalidFormat: 'INVALID_PHONE_NUMBER',
} as const;

const phoneNumberValidator = (phoneNumberString: string): string =>
  validFormat(phoneNumberString) ? '' : t(PhoneNumberErrors.InvalidFormat);

export default phoneNumberValidator;
