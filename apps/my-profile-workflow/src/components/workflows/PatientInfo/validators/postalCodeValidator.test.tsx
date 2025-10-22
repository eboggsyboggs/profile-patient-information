import postalCodeValidator, { PostalCodeErrors } from './postalCodeValidator';

test('valid postalCode with 5 digit ', () => {
  const postalCode = '78741';
  expect(postalCodeValidator(postalCode)).toBe('');
});

test('valid postalCode with 5 digit and 4 digit ', () => {
  const postalCode = '78741-1234';
  expect(postalCodeValidator(postalCode)).toBe('');
});

test('invalid postalCode: incorrect length', () => {
  const postalCode = '7874';
  expect(postalCodeValidator(postalCode)).toBe(PostalCodeErrors.InvalidFormat);
});

test('invalid postalCode: incorrect format', () => {
  const postalCode = '7874123';
  expect(postalCodeValidator(postalCode)).toBe(PostalCodeErrors.InvalidFormat);
});
