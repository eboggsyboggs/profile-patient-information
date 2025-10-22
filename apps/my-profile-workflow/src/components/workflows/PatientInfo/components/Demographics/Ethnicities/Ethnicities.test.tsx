import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import MockValueSets from '~mocks/valueSets';
import type { Demographics } from '~types/shared';
import { ETHNICITY_FIELD } from '~workflows/PatientInfo/PatientInfoPage';
import Ethnicities from './Ethnicities';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

interface EthnicitiesControllerProps {
	testDemographics: Demographics;
}

const EthnicitiesController: React.FC<EthnicitiesControllerProps> = ({
	testDemographics,
}) => {
	const [demographics, setDemographics] = useState(testDemographics);

	const setDemographicsVal = (prop: string, value: any) => {
		return setDemographics((prevState) => ({ ...prevState, [prop]: value }));
	};

	return (
		<Ethnicities
			demographics={demographics}
			demographicsFields={MockValueSets}
			setVal={setDemographicsVal}
		/>
	);
};

const renderPage = (demographics?: Demographics) => {
	const testDemographics = demographics || patient.demographics;
	return render(
		<MemoryRouter>
			<EthnicitiesController testDemographics={testDemographics} />
		</MemoryRouter>
	);
};

/* eslint-disable testing-library/no-node-access */
// These query selectors are so dumb, the spark multiselect is crazy unaccessible
const getHiddenEthnicitiesInputs = () =>
	document.querySelectorAll(`#${ETHNICITY_FIELD} > div > input[type=hidden]`);
const getEthnicityGroup = () =>
	screen.getByRole('combobox', {
		name: new RegExp(t('HISPANIC_OR_LATINO'), 'i'),
	});
const getEthnicities = () =>
	document.querySelector(`#${ETHNICITY_FIELD} > div > div > div > input`);
const getDeclineEthnicity = () =>
	screen.getByRole('checkbox', {
		name: new RegExp(t('PREFER_NOT_TO_ANSWER'), 'i'),
	});
const getEthnicityVals = () =>
	Array.from(getHiddenEthnicitiesInputs()).map(
		(el) => (el as HTMLInputElement).value
	);

describe('Ethnicities', () => {
	test('containers render', () => {
		renderPage();
		expect(getEthnicityVals()).toEqual(patient.demographics.ethnicities);
		expect((getEthnicityGroup() as HTMLInputElement).value).toEqual(
			patient.demographics.ethnicityGroup
		);
		expect(getDeclineEthnicity()).not.toBeChecked();
	});

	test('ethnicities removed if not hispanic/latino', async () => {
		renderPage({ ...patient.demographics, ethnicityGroup: '' });
		expect(getEthnicities()).not.toBeInTheDocument();
		const ethnicityGroup = getEthnicityGroup();
		userEvent.selectOptions(
			ethnicityGroup,
			within(ethnicityGroup).getByRole('option', { name: 'Yes' })
		);
		expect(getEthnicities()).toBeInTheDocument();
	});

	test('user declines to state ethnicities', async () => {
		renderPage();
		expect(getEthnicityVals().length).toBe(1);
		expect(getDeclineEthnicity()).not.toBeChecked();
		expect(getEthnicityGroup()).toBeEnabled();
		expect(getEthnicities()).toBeEnabled();
		userEvent.click(getDeclineEthnicity());
		expect(getEthnicityVals().length).toBe(0);
		expect(getDeclineEthnicity()).toBeChecked();
		expect(getEthnicityGroup()).toBeDisabled();
		expect(getEthnicities()).not.toBeInTheDocument();
	});
});
