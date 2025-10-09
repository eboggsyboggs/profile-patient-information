const validFormat = (postalCodeString: string) => {
  const postalCodeReg = /^\d{5}(-\d{4})?$/;
  return postalCodeReg.test(postalCodeString);
};

export const PostalCodeErrors = {
  InvalidFormat: 'INVALID_POSTAL_CODE',
} as const;

const postalCodeValidator = (postalCodeString: string): string => {
  let postalCodeError = '';
  if (!validFormat(postalCodeString)) postalCodeError = PostalCodeErrors.InvalidFormat;
  return postalCodeError;
};

export default postalCodeValidator;
