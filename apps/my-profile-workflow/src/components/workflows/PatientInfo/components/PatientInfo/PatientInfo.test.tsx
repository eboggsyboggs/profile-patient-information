import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import { convertDateToUX } from '~lib/format';
import patient from '~mocks/patient';
import type { PatientInfo as PatientInfoType } from '~types/shared';
import { ErrorsState } from '~types/shared';
import PatientInfo from './PatientInfo';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const defaultInfo = {
	...patient.info,
	birthDate: patient.info.birthDate
		? convertDateToUX(patient.info.birthDate)
		: '',
} as PatientInfoType;
interface PatientInfoControllerProps {
	info: PatientInfoType;
}

const PatientInfoController: React.FC<PatientInfoControllerProps> = ({
	info: thisPatientInfo,
}) => {
	const [info, setInfo] = useState(thisPatientInfo);

	const setInfoVal = (prop: string, value: any) => {
		return setInfo((prevState) => ({ ...prevState, [prop]: value }));
	};

	const [errorsState, setErrorsState] = useState<ErrorsState>({
		birthDate: '',
		email: '',
	});

	return (
		<PatientInfo
			info={info}
			errorsState={errorsState}
			setErrorsState={setErrorsState}
			setVal={setInfoVal}
		/>
	);
};

type RenderPageProps = {
	info?: PatientInfoType;
};

const renderPage = (props?: RenderPageProps) => {
	const info = props?.info || defaultInfo;
	return render(
		<MemoryRouter>
			<PatientInfoController info={info} />
		</MemoryRouter>
	);
};

const getFirstName = () =>
	screen.getByRole('textbox', { name: t('FIRST_NAME') });
const getFirstNameUsed = () =>
	screen.getByRole('textbox', { name: new RegExp(t('FIRST_NAME_USED'), 'i') });
const getLastName = () =>
	screen.getByRole('textbox', { name: new RegExp(t('LAST_NAME'), 'i') });
const getDOB = () =>
	screen.getByRole('textbox', { name: new RegExp(t('DOB'), 'i') });
const getEmail = () =>
	screen.getByRole('textbox', { name: new RegExp(t('EMAIL'), 'i') });

describe('Patient Info', () => {
	test('containers render', () => {
		renderPage();
		expect(getFirstName()).toBeVisible();
	});

	test('autofills patient data', () => {
		const { info } = patient;
		renderPage();
		expect((getFirstName() as HTMLInputElement).value).toBe(info.firstName);
		expect((getFirstNameUsed() as HTMLInputElement).value).toBe(
			info.firstNameUsed
		);
		expect((getLastName() as HTMLInputElement).value).toBe(info.lastName);
		expect((getDOB() as HTMLInputElement).value).toBe(
			convertDateToUX(info.birthDate)
		);
		expect((getEmail() as HTMLInputElement).value).toBe(info.email);
	});

	test('state works', () => {
		const info = {
			...defaultInfo,
			disableFirstName: false,
			firstName: '',
		};
		renderPage({ info });
		userEvent.type(getFirstName(), 'A');
		expect((getFirstName() as HTMLInputElement).value).toBe('A');
	});
});
