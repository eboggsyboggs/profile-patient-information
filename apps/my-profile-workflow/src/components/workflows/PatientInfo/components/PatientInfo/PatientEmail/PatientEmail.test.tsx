import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import type { PatientInfo } from '~types/shared';
import { ErrorsState } from '~types/shared';
import PatientEmail from './PatientEmail';

setupI18nForTesting();

const PatientEmailController: React.FC<{ patientInfo: PatientInfo }> = ({
	patientInfo,
}) => {
	const [info, setInfo] = useState(patientInfo);

	const setInfoVal = (prop: string, value: any) => {
		return setInfo((prevState) => ({ ...prevState, [prop]: value }));
	};
	const [errorsState, setErrorsState] = useState<ErrorsState>({ email: '' });

	return (
		<PatientEmail
			info={info}
			errorsState={errorsState}
			setErrorsState={setErrorsState}
			setVal={setInfoVal}
		/>
	);
};

const renderPage = (info: PatientInfo) => {
	return render(<PatientEmailController patientInfo={info} />);
};

describe('PatientEmail - User enters with an email (disableEmail = true)', () => {
	test('No Email checkbox invisible', async () => {
		renderPage(patient.info);
		expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
	});
});

describe('PatientEmail - User enters without an email (noEmail = true)', () => {
	test('No Email checkbox visible', async () => {
		renderPage({
			...patient.info,
			disableEmail: false,
			email: '',
		});
		expect(screen.getByRole('checkbox')).toBeInTheDocument();
	});

	test('No Email checkbox clears and disables email', async () => {
		renderPage({
			...patient.info,
			disableEmail: false,
			email: 'aaa',
		});
		expect(screen.getByRole('textbox')).toHaveValue('aaa');
		userEvent.click(screen.getByRole('checkbox'));
		expect(screen.getByRole('textbox')).toHaveValue('');
		expect(screen.getByRole('textbox')).toBeDisabled();
	});
});
