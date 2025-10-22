import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import MockValueSets from '~mocks/valueSets';
import Demographics from './Demographics';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const renderPage = () => {
	return render(
		<MemoryRouter>
			<Demographics
				demographics={patient.demographics}
				demographicsFields={MockValueSets}
				setVal={() => {}}
			/>
		</MemoryRouter>
	);
};

const getMaritalStatus = () =>
	screen.getByRole('combobox', { name: new RegExp(t('MARITAL_STATUS'), 'i') });
describe('Demographics', () => {
	test('containers render', () => {
		renderPage();
		expect(getMaritalStatus()).toBeInTheDocument();
	});

	test('autofills patient data', () => {
		renderPage();
		const { demographics } = patient;
		expect((getMaritalStatus() as HTMLInputElement).value).toBe(
			demographics.maritalStatus
		);
	});
});
