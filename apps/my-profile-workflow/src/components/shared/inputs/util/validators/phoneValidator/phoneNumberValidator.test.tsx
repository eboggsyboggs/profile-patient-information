import phoneNumberValidator, { PhoneNumberErrors } from './phoneNumberValidator';
import { setupI18nForTesting } from '~i18n';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

describe('phoneNumberValidator', () => {
  test('valid phoneNumber', () => {
    expect(phoneNumberValidator('(661) 513-9222')).toBe('');
  });

  test('invalid phoneNumber: incorrect length', () => {
    expect(phoneNumberValidator('(661) 513-922')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('invalid phoneNumber: single number repeated', () => {
    expect(phoneNumberValidator('(555) 555-5555')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('invalid phoneNumber: area code starts with 0 or 1', () => {
    expect(phoneNumberValidator('(061) 513-9222')).toBe(t(PhoneNumberErrors.InvalidFormat));
    expect(phoneNumberValidator('(161) 513-9222')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('invalid phoneNumber: local prefix starts with 0 or 1', () => {
    expect(phoneNumberValidator('(661) 013-9222')).toBe(t(PhoneNumberErrors.InvalidFormat));
    expect(phoneNumberValidator('(661) 113-9222')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('invalid phoneNumber: 555 area code', () => {
    expect(phoneNumberValidator('(555) 513-9222')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('invalid phoneNumber: area code ends in 11', () => {
    expect(phoneNumberValidator('(611) 513-9222')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('invalid phoneNumber: local prefix is 555 and local suffix is between 0100 and 0199 inclusive', () => {
    expect(phoneNumberValidator('(661) 555-0150')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('invalid phoneNumber: local prefix is 555 and local suffix is 1212', () => {
    expect(phoneNumberValidator('(661) 555-1212')).toBe(t(PhoneNumberErrors.InvalidFormat));
  });

  test('valid phoneNumber: local prefix is 555 but local suffix is not between 0100 and 0199 OR 1212', () => {
    expect(phoneNumberValidator('(661) 555-1313')).toBe('');
  });

  test('valid phoneNumber: local number is all same number', () => {
    expect(phoneNumberValidator('(661) 555-5555')).toBe('');
  });
});
