import { MockedProvider } from '@apollo/client/testing';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { setupI18nForTesting } from '~i18n';
import { MockPatient, PUT_PATIENT_MOCK } from '~mocks/patient';
import { GET_VALUE_SETS_MOCK } from '~mocks/valueSets';
import PatientInfoPage from './PatientInfoPage';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const TestComponent = ({ patient = MockPatient }) => {
	return (
		<MemoryRouter>
			<MockedProvider mocks={[GET_VALUE_SETS_MOCK, PUT_PATIENT_MOCK]}>
				<PatientInfoPage patient={patient} setPatient={() => {}} />
			</MockedProvider>
		</MemoryRouter>
	);
};

describe.skip('PatientInfoPage', () => {
	beforeEach(() => {
		// scrollIntoView is not implemented in jsdom
		window.HTMLElement.prototype.scrollIntoView = () => {};
	});
	it('should show unsaved info modal', () => {
		render(<TestComponent />);
		const nameField = screen.getByRole('textbox', {
			name: t('FIRST_NAME_USED') + ' ' + t('FIRST_NAME_USED_TOOLTIP'),
		});
		userEvent.type(nameField, 'jorg');
		const backButton = screen.getByRole('button', { name: t('BACK_TO_MENU') });
		userEvent.click(backButton);
		screen.getByRole('heading', { name: t('UNSAVED_INFO') });
	});

	it('should trigger error message for empty required field', () => {
		const patientMissingRequired = JSON.parse(JSON.stringify(MockPatient));
		patientMissingRequired.info.birthDate = '';
		render(<TestComponent patient={patientMissingRequired} />);
		const continueButton = screen.getByRole('button', { name: t('CONTINUE') });
		userEvent.click(continueButton);
		screen.getByText(t('REQUIRED_FIELD') as string);
	});

	it('should continue to page 2 and successfully submit', async () => {
		render(<TestComponent />);
		const continueButton = screen.getByRole('button', { name: t('CONTINUE') });
		userEvent.click(continueButton);
		screen.getByRole('heading', {
			name: 'Demographics Certain state, federal, and grant-related programs require this information to make sure we are providing the best quality of care for everyone.',
		});
		const submitButton = screen.getByRole('button', {
			name: t('CONFIRM_AND_SUBMIT'),
		});
		userEvent.click(submitButton);
	});
});
