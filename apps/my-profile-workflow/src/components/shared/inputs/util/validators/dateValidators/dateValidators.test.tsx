import { birthDateValidator, DateErrors, dateValidator } from '.';
import { setupI18nForTesting } from '~i18n';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const thisYear = new Date().getFullYear();

describe('birthDateValidator', () => {
  test('valid birthDate', () => {
    const birthDate = '05-17-1990';
    expect(birthDateValidator(birthDate)).toBe('');
  });

  test('invalid birthDate: incorrect length', () => {
    const birthDate = '05-17-199';
    expect(birthDateValidator(birthDate)).toBe(t(DateErrors.InvalidFormat));
  });

  test('invalid birthDate: invalid date', () => {
    const birthDate = '13-17-1990';
    expect(birthDateValidator(birthDate)).toBe(t(DateErrors.InvalidFormat));
  });

  test('invalid birthDate: birth date in the future', () => {
    const birthDate = `05-17-${thisYear + 1}`;
    expect(birthDateValidator(birthDate)).toBe(t(DateErrors.InvalidFormat));
  });

  test('invalid birthDate: no vampires', () => {
    const birthDate = `05-17-${thisYear - 126}`;
    expect(birthDateValidator(birthDate)).toBe(t(DateErrors.InvalidFormat));
  });
});

describe('dateValidator', () => {
  test('valid date', () => {
    const date = '05-17-1990';
    expect(dateValidator(date)).toBe('');
  });

  test('invalid date: incorrect length', () => {
    const date = '05-17-199';
    expect(dateValidator(date)).toBe(t(DateErrors.InvalidFormat));
  });

  test('valid date: date in the future', () => {
    const date = `05-17-${thisYear + 1}`;
    expect(dateValidator(date)).toBe('');
  });

  test('invalid date: invalid date', () => {
    const date = '13-17-1990';
    expect(dateValidator(date)).toBe(t(DateErrors.InvalidFormat));
  });
});
