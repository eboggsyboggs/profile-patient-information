import { setupI18nForTesting } from '~i18n';
import { maxLengthValidator, maxValidator, minValidator, patternValidator } from './validators';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);
const pattern =
  "[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?";
describe('validators', () => {
  it('should not return an error string for a valid pattern', () => {
    expect(patternValidator('test', 'test')).toEqual('');
  });

  it('should return an error string for a failed pattern validator', () => {
    expect(patternValidator('toast', 'test')).toEqual(t('INVALID_FORMAT'));
  });

  it('should not return an error string for a valid email', () => {
    expect(patternValidator('test@email.com', pattern)).toEqual('');
  });
  it('should return an error string for an invalid email', () => {
    expect(patternValidator('test', pattern)).toEqual(t('INVALID_FORMAT'));
  });

  it('should not return an error string for a string of appropriate length', () => {
    expect(maxLengthValidator('test string', 30)).toEqual('');
  });

  it('should return an error string for a string of excessive length', () => {
    expect(maxLengthValidator('test string of excessive length', 10)).toEqual(
      t('EXCEEDS_MAX_CHAR_LIMIT', { maxLength: 10 })
    );
  });

  it('should not return an error string for a valid max value', () => {
    expect(maxValidator('30', 100)).toEqual('');
  });

  it('should return an error string for a value that exceeds max limit', () => {
    expect(maxValidator('100', 30)).toEqual(t('EXCEEDS_MAX_VALUE', { maxValue: 30 }));
  });

  it('should not return an error string for a valid min value', () => {
    expect(minValidator('30', 10)).toEqual('');
  });

  it('should return an error string for a string of excessive length', () => {
    expect(minValidator('10', 30)).toEqual(t('BELOW_MIN_VALUE', { minValue: 30 }));
  });
});
