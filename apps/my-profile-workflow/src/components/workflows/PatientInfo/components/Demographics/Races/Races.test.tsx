import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import MockValueSets from '~mocks/valueSets';
import { RACE_FIELD } from '~workflows/PatientInfo/PatientInfoPage';
import Races from './Races';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const RacesController: React.FC = () => {
	const [demographics, setDemographics] = useState(patient.demographics);

	const setDemographicsVal = (prop: string, value: any) => {
		return setDemographics((prevState) => ({ ...prevState, [prop]: value }));
	};

	return (
		<Races
			demographics={demographics}
			demographicsFields={MockValueSets}
			setVal={setDemographicsVal}
		/>
	);
};

const renderPage = () => {
	return render(
		<MemoryRouter>
			<RacesController />
		</MemoryRouter>
	);
};

/* eslint-disable testing-library/no-node-access */
// These query selectors are so dumb, the spark multiselect is crazy unaccessible
const getHiddenRacesInputs = () =>
	document.querySelectorAll(`#${RACE_FIELD} > div > input[type=hidden]`);
const getRaces = () =>
	document.querySelector(`#${RACE_FIELD} > div > div > div > input`);
const getRaceVals = () =>
	Array.from(getHiddenRacesInputs()).map(
		(el) => (el as HTMLInputElement).value
	);
const getDeclineRace = () =>
	screen.getByRole('checkbox', {
		name: new RegExp(t('PREFER_NOT_TO_ANSWER'), 'i'),
	});

describe('Races', () => {
	test('containers render', () => {
		renderPage();
		expect(getRaceVals()).toEqual(patient.demographics.races);
		expect(getDeclineRace()).not.toBeChecked();
	});

	test('user declines to state race', async () => {
		renderPage();
		expect(getRaceVals().length).toBe(1);
		expect(getDeclineRace()).not.toBeChecked();
		expect(getRaces()).toBeEnabled();
		userEvent.click(getDeclineRace());
		expect(getRaceVals().length).toBe(0);
		expect(getDeclineRace()).toBeChecked();
		expect(getRaces()).toBeDisabled();
	});
});
