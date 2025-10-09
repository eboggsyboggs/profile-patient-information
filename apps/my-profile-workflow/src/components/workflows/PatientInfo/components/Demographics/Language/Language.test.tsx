import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import MockValueSets from '~mocks/valueSets';
import Language from './Language';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const LanguageController: React.FC = () => {
	const [demographics, setDemographics] = useState(patient.demographics);

	const setDemographicsVal = (prop: string, value: any) => {
		return setDemographics((prevState) => ({ ...prevState, [prop]: value }));
	};

	return (
		<Language
			demographics={demographics}
			demographicsFields={MockValueSets}
			setVal={setDemographicsVal}
		/>
	);
};

const renderPage = () => {
	return render(
		<MemoryRouter>
			<LanguageController />
		</MemoryRouter>
	);
};

const getLanguage = () =>
	screen.getByRole('combobox', {
		name: new RegExp(t('PREFERRED_LANGUAGE'), 'i'),
	});
const getDeclineLanguage = () =>
	screen.getByRole('checkbox', {
		name: new RegExp(t('PREFER_NOT_TO_ANSWER'), 'i'),
	});

describe('Language', () => {
	test('containers render', () => {
		renderPage();
		expect((getLanguage() as HTMLInputElement).value).toBe(
			patient.demographics.language
		);
		expect(getDeclineLanguage()).not.toBeChecked();
	});

	test('user declines to state language', () => {
		renderPage();
		expect((getLanguage() as HTMLInputElement).value).toBe(
			patient.demographics.language
		);
		expect(getDeclineLanguage()).not.toBeChecked();
		expect(getLanguage()).toBeEnabled();
		userEvent.click(getDeclineLanguage());
		expect((getLanguage() as HTMLInputElement).value).toBe('');
		expect(getDeclineLanguage()).toBeChecked();
		expect(getLanguage()).toBeDisabled();
	});
});
