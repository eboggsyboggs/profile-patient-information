import { MockedProvider } from '@apollo/client/testing';
import { render, screen } from '@testing-library/react';
import React, { useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import { GET_VALUE_SETS_MOCK } from '~mocks/valueSets';
import type { Patient } from '~types/shared';
import DemographicsCard from './DemographicsCard';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);
interface DemographicsCardControllerProps {
	patientInfo: Patient;
}

const DemographicsCardController: React.FC<DemographicsCardControllerProps> = (
	props
) => {
	const { patientInfo } = props;
	const [patientInfoState, setPatientInfoState] = useState(patientInfo);

	return (
		<DemographicsCard
			patientInfo={patientInfoState}
			setPatientInfo={setPatientInfoState}
		/>
	);
};

const renderPage = (GET_VALUE_SETS = GET_VALUE_SETS_MOCK) => {
	return render(
		<ErrorBoundary fallback={<h1>This is the error page</h1>}>
			<MemoryRouter>
				<MockedProvider mocks={[GET_VALUE_SETS]}>
					<DemographicsCardController patientInfo={patient} />
				</MockedProvider>
			</MemoryRouter>
		</ErrorBoundary>
	);
};

const getSex = () =>
	screen.getByRole('combobox', { name: new RegExp(t('ASSIGNED_SEX'), 'i') });
const querySex = () =>
	screen.queryByRole('combobox', { name: new RegExp(t('ASSIGNED_SEX'), 'i') });

describe('DemographicsCard', () => {
	test('containers render', async () => {
		renderPage();
		await screen.findByText('Preferred language'); // To assure the form loaded, check that at least one field is rendering.
	});

	test('SOGI fields are not present', async () => {
		renderPage();
		await screen.findByText('Preferred language'); // To assure the form loaded, check that at least one field is rendering.
		expect(querySex()).not.toBeInTheDocument();
	});

	test('SOGI fields are present', async () => {
		renderPage();
		await screen.findByText('Preferred language'); // To assure the form loaded, check that at least one field is rendering.
		expect(getSex()).toBeVisible();
	});
});
