import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import { convertPhoneToUX } from '~lib/format';
import patient from '~mocks/patient';
import type { Phone as PhoneInterface } from '~types/shared';
import {
	ErrorsState,
	HomePhone,
	MobilePhone,
	PhoneConsent,
} from '~types/shared';
import PhoneInfo from './PhoneInfo';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const defaultPhoneInfo = {
	...patient.phone,
	homePhone: convertPhoneToUX(patient.phone.homePhone),
	mobilePhone: convertPhoneToUX(patient.phone.mobilePhone),
} as PhoneInterface;

interface PhoneInfoControllerProps {
	phoneInfo: PhoneInterface;
	isTPU?: boolean;
}

const PhoneInfoController: React.FC<PhoneInfoControllerProps> = ({
	phoneInfo,
}) => {
	const [phoneInfoState, setPhoneInfoState] = useState(phoneInfo);

	const [errorsState, setErrorsState] = useState<ErrorsState>({
		phoneNumber: '',
	});

	const setPhoneInfoVal = (prop: string, value: any) => {
		return setPhoneInfoState((prevState) => ({ ...prevState, [prop]: value }));
	};

	return (
		<PhoneInfo
			phoneInfo={phoneInfoState}
			errorsState={errorsState}
			setErrorsState={setErrorsState}
			setVal={setPhoneInfoVal}
		/>
	);
};

type RenderPageProps = {
	phoneInfo?: PhoneInterface;
};

const renderPage = (props?: RenderPageProps) => {
	const phoneInfo = props?.phoneInfo || defaultPhoneInfo;

	return render(
		<MemoryRouter>
			<PhoneInfoController phoneInfo={phoneInfo} />
		</MemoryRouter>
	);
};

const getPhone = () =>
	screen.getByRole('textbox', { name: new RegExp(t('PRIMARY_PHONE'), 'i') });
const getPhoneType = () =>
	screen.getByRole('combobox', { name: new RegExp(t('PHONE_TYPE'), 'i') });

const getConsentEl = (type: string, name: string): HTMLInputElement => {
	const consentInput = screen.getByRole('group', {
		name: new RegExp(t(`CONSENT_TO_${type}`), 'i'),
	});
	return within(consentInput).getByRole('radio', { name }) as HTMLInputElement;
};

describe('Patient Info Page', () => {
	test('containers render', () => {
		renderPage();
		const primaryPhone = getPhone();
		expect(primaryPhone).toBeVisible();
	});

	test('required fields are required', () => {
		renderPage();
		expect(getConsentEl('CALL', t('YES'))).toBeRequired();
		expect(getConsentEl('CALL', t('NO'))).toBeRequired();
		expect(getConsentEl('TEXT', t('YES'))).toBeRequired();
		expect(getConsentEl('TEXT', t('NO'))).toBeRequired();
	});

	test('autofills patient data', () => {
		renderPage();
		const { phone } = patient;
		const primaryPhone = getPhone();
		const phoneType = getPhoneType();
		const phoneNumber =
			phone.phoneType === MobilePhone ? phone.mobilePhone : phone.homePhone;

		expect((phoneType as HTMLInputElement).value).toBe(phone.phoneType);
		expect((primaryPhone as HTMLInputElement).value).toBe(
			convertPhoneToUX(phoneNumber)
		);
		expect(getConsentEl('CALL', t('YES')).checked).toBe(
			phone.consentToCall === PhoneConsent.Yes
		);
		expect(getConsentEl('CALL', t('NO')).checked).toBe(
			phone.consentToCall === PhoneConsent.No
		);
		expect(getConsentEl('TEXT', t('YES')).checked).toBe(
			phone.consentToText === PhoneConsent.Yes
		);
		expect(getConsentEl('TEXT', t('NO')).checked).toBe(
			phone.consentToText === PhoneConsent.No
		);
	});
});

describe('Phone Info disabled handling', () => {
	test('consent enabled when mobile', () => {
		const phoneInfo = {
			...defaultPhoneInfo,
			phoneType: MobilePhone,
		};
		renderPage({ phoneInfo });

		expect(
			screen.getByRole('group', { name: new RegExp(t('CONSENT_TO_CALL'), 'i') })
		).toBeInTheDocument();
		expect(
			screen.getByRole('group', { name: new RegExp(t('CONSENT_TO_TEXT'), 'i') })
		).toBeInTheDocument();
	});

	test('consent removed when not mobile', () => {
		const phoneInfo = {
			...defaultPhoneInfo,
			phoneType: HomePhone,
		};
		renderPage({ phoneInfo });
		expect(
			screen.queryByRole('group', {
				name: new RegExp(t('CONSENT_TO_CALL'), 'i'),
			})
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole('group', {
				name: new RegExp(t('CONSENT_TO_TEXT'), 'i'),
			})
		).not.toBeInTheDocument();
	});

	test('state works', () => {
		renderPage();
		userEvent.selectOptions(getPhoneType(), ['homePhone']);
		expect((getPhoneType() as HTMLInputElement).value).toBe('homePhone');
	});
});
