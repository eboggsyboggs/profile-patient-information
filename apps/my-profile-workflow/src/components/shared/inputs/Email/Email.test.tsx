import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import Email from './Email';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const labelText = t('EMAIL');
const emailText = new RegExp(labelText, 'i');

interface EmailControllerProps {
	disableEmail?: boolean;
	email: string;
	isTPU?: boolean;
}

const EmailController: React.FC<EmailControllerProps> = (props) => {
	const { disableEmail, email } = props;
	const [emailVal, setEmailVal] = useState(email);
	const [emailError, setEmailError] = useState('');

	return (
		<Email
			id='email'
			ariaLabel={labelText}
			value={emailVal}
			error={t(emailError)}
			setValue={setEmailVal}
			setError={setEmailError}
			labelText={labelText}
			required={!disableEmail}
		/>
	);
};

interface RenderPageProps {
	disableEmail?: boolean;
	email?: string;
	isTPU?: boolean;
}

const renderPage = (props?: RenderPageProps) => {
	const email = props?.email || patient.info.email;
	const disableEmail = patient.info.disableEmail;

	return render(<EmailController email={email} disableEmail={disableEmail} />);
};

const getEmail = () => screen.getByRole('textbox', { name: emailText });
const getEmailVal = () => (getEmail() as HTMLInputElement).value;

describe('Email', () => {
	test('containers render', () => {
		renderPage();
		expect(getEmail()).toBeVisible();
	});

	test('autofills patient data', () => {
		renderPage({ email: patient.info.email });
		expect(getEmailVal()).toBe(patient.info.email);
	});

	test('state is working', () => {
		renderPage({ email: 'a' });
		userEvent.type(getEmail(), 'b');
		expect(getEmailVal()).toBe('ab');
	});

	test('no error with valid email', () => {
		renderPage({ email: patient.info.email });
		fireEvent.blur(getEmail());
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	});

	test('error with invalid email', () => {
		renderPage({ email: 'joe' });
		fireEvent.blur(getEmail());
		expect(screen.getByRole('alert')).toBeVisible();
	});

	test('error disappears with valid email', () => {
		renderPage({ email: 'joe' });
		fireEvent.blur(getEmail());
		expect(screen.getByRole('alert')).toBeVisible();
		userEvent.type(getEmail(), '@schmo.go');
		fireEvent.blur(getEmail());
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	});

	test('email is NOT required for patient logging in as self, if there is an email already', () => {
		renderPage();
		expect(getEmail()).not.toBeRequired();
	});

	test('email is required for patient logging in as self, if there is NO email already', () => {
		renderPage({ disableEmail: false });
		expect(getEmail()).toBeRequired();
	});

	test('email is not required for TPU, when there is already an email', () => {
		renderPage({ isTPU: true });
		expect(getEmail()).not.toBeRequired();
	});

	test('email is not required for TPU, even when there is NO email', () => {
		renderPage({ disableEmail: false, isTPU: true });
		expect(getEmail()).not.toBeRequired();
	});
});
