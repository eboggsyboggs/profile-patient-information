import emailValidator, { EmailErrors } from './emailValidator';

test('valid email', () => {
  const email = 'joe@schmo.go';
  expect(emailValidator(email)).toBe('');
});

test('valid email (with caps)', () => {
  const email = 'Joe@Schmo.Go';
  expect(emailValidator(email)).toBe('');
});

test('valid email (with . in name)', () => {
  const email = 'joe.joe@schmo.go';
  expect(emailValidator(email)).toBe('');
});

test('invalid email: no @ or .', () => {
  const email = 'joe';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no .', () => {
  const email = 'joe@';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no char between @ and .', () => {
  const email = 'joe@.';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no char after .', () => {
  const email = 'joe@s.';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no space allowed before @', () => {
  const email = 'my name joejoe@schmo.go';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no space allowed after @', () => {
  const email = 'joe@ schmo.go';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no space after the last .', () => {
  const email = 'joe@schmo. go';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no space allowed after valid address', () => {
  const email = 'joe@schmo.go my name is joe';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no double @', () => {
  const email = '@joe@schmo.go';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
  const email2 = 'this@is.re@al';
  expect(emailValidator(email2)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no special characters allowed after @', () => {
  const email = 'joe@schmo!.go';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no special characters allowed after .', () => {
  const email = 'joe@shmo.go!';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});

test('invalid email: no . then @', () => {
  const email = 'joe.@schmo.go';
  expect(emailValidator(email)).toBe(EmailErrors.InvalidFormat);
});
