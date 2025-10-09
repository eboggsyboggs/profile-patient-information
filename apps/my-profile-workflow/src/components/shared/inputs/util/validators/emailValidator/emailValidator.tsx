const validFormat = (emailString: string) => {
	// https://metacpan.org/pod/Email::Valid
	// https://regexr.com/2rhq7
	// validating emails is a bit of a contentious topic
	// aNet adheres to the above pod/Email::Valid which uses RFC2822
	const emailReg =
		/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
	return emailReg.test(emailString);
};

export const EmailErrors = {
	InvalidFormat: 'INVALID_EMAIL',
} as const;

const emailValidator = (emailString: string): string => {
	let emailError = '';
	if (!validFormat(emailString)) emailError = EmailErrors.InvalidFormat;
	return emailError;
};

export default emailValidator;
