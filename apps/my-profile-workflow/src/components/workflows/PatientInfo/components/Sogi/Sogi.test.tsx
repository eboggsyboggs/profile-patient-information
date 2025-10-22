import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import MockValueSets from '~mocks/valueSets';
import type { Sogi as SogiType } from '~types/shared';
import {
	genderIdentityOtherCode,
	orientationOtherCode,
} from '~workflows/PatientInfo/constants';
import Sogi from './Sogi';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

interface SogiControllerProps {
	sogi: SogiType;
}

const SogiController: React.FC<SogiControllerProps> = ({ sogi: thisSogi }) => {
	const [sogi, setSogi] = useState(thisSogi);

	const setVal = (prop: string, value: any) => {
		return setSogi((prevState) => ({ ...prevState, [prop]: value }));
	};

	return (
		<Sogi sogi={sogi} setVal={setVal} demographicsFields={MockValueSets} />
	);
};

type RenderPageProps = {
	sogi?: SogiType;
};

const renderPage = (props?: RenderPageProps) => {
	const sogi = props?.sogi || { ...patient.sogi };
	return render(
		<MemoryRouter>
			<SogiController sogi={sogi} />
		</MemoryRouter>
	);
};
const getSex = () =>
	screen.getByRole('combobox', { name: new RegExp(t('ASSIGNED_SEX'), 'i') });
const getGender = () =>
	screen.getByRole('combobox', { name: new RegExp(t('GENDER_IDENTITY'), 'i') });
const getOrientation = () =>
	screen.getByRole('combobox', {
		name: new RegExp(t('SEXUAL_ORIENTATION'), 'i'),
	});
const getPronouns = () =>
	screen.getByRole('combobox', { name: new RegExp(t('PRONOUNS'), 'i') });
const getGenderOther = () =>
	screen.getByRole('textbox', {
		name: new RegExp(t('OTHER_PLEASE_SPECIFY'), 'i'),
	});
const getOrientationOther = () =>
	screen.getByRole('textbox', {
		name: new RegExp(t('OTHER_PLEASE_SPECIFY'), 'i'),
	});
const getGenderIdentityLightboxButton = () =>
	screen.getByRole('button', { name: new RegExp(t('GENDER_IDENTITY_INFO')) });
const getCloseLightboxButton = () =>
	screen.getByRole('button', { name: 'Close Modal' });

describe('SOGI Fields', () => {
	test('containers render', () => {
		renderPage();
		expect(getSex()).toBeVisible();
	});

	test('autofills patient data', () => {
		renderPage();
		const { sogi } = patient;
		expect((getSex() as HTMLInputElement).value).toBe(sogi.sex);
		expect((getGender() as HTMLInputElement).value).toBe(sogi.gender);
		expect((getOrientation() as HTMLInputElement).value).toBe(sogi.orientation);
		expect((getPronouns() as HTMLInputElement).value).toBe(sogi.pronouns);
	});

	test('state works', () => {
		renderPage();
		userEvent.selectOptions(getGender(), [genderIdentityOtherCode]);
		expect((getGender() as HTMLInputElement).value).toBe(
			genderIdentityOtherCode
		);
	});

	test('text is required if gender is Other', () => {
		const sogi = {
			...patient.sogi,
			gender: genderIdentityOtherCode,
		};
		renderPage({ sogi });
		expect(getGenderOther()).toBeRequired();
	});

	test('gender identity lightbox is available on click', () => {
		renderPage();
		userEvent.click(getGenderIdentityLightboxButton());
		expect(getCloseLightboxButton()).toBeVisible();
	});

	test('text is required if orientation is Other', () => {
		const sogi = {
			...patient.sogi,
			orientation: orientationOtherCode,
		};
		renderPage({ sogi });
		expect(getOrientationOther()).toBeRequired();
	});
});
