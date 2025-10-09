import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { setupI18nForTesting } from '~i18n';
import patient from '~mocks/patient';
import type { Address as AddressType } from '~types/shared';
import { ErrorsState } from '~types/shared';
import Address from './Address';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);
interface AddressControllerProps {
	address: AddressType;
}

const AddressController: React.FC<AddressControllerProps> = ({ address }) => {
	const [addressState, setAddressState] = useState(address);
	const [errorsState, setErrorsState] = useState<ErrorsState>({
		postalCode: '',
	});
	const setVal = (prop: string, val: any) =>
		setAddressState((prevState) => ({ ...prevState, [prop]: val }));
	return (
		<Address
			address={addressState}
			errorsState={errorsState}
			setErrorsState={setErrorsState}
			setVal={setVal}
		/>
	);
};

type RenderPageProps = {
	address?: AddressType;
};

const renderPage = (props?: RenderPageProps) => {
	const address = props?.address || { ...patient.address };
	return render(<AddressController address={address} />);
};

const getAddress = () =>
	screen.getByRole('textbox', { name: new RegExp(t('MAILING_ADDRESS'), 'i') });
const getUnit = () =>
	screen.getByRole('textbox', { name: new RegExp(t('UNIT'), 'i') });
const getCity = () =>
	screen.getByRole('textbox', { name: new RegExp(t('CITY'), 'i') });
const getState = () =>
	screen.getByRole('combobox', { name: new RegExp(t('STATE'), 'i') });
const getPostalCode = () =>
	screen.getByRole('textbox', { name: new RegExp(t('POSTAL_CODE'), 'i') });

describe(' Address', () => {
	test('containers render', () => {
		renderPage();
		expect(getAddress()).toBeVisible();
	});

	test('autofills patient data', () => {
		renderPage();
		const { address } = patient;
		expect((getAddress() as HTMLInputElement).value).toBe(address.line);
		expect((getUnit() as HTMLInputElement).value).toBe(address.unit);
		expect((getCity() as HTMLInputElement).value).toBe(address.city);
		expect((getState() as HTMLInputElement).value).toBe(address.state);
		expect((getPostalCode() as HTMLInputElement).value).toBe(
			address.postalCode
		);
	});

	test('state works', () => {
		const address = { ...patient.address, postalCode: '' };
		renderPage({ address });
		const input = getPostalCode() as HTMLInputElement;
		userEvent.type(input, '12345');
		expect(input.value).toBe('12345');
	});
});
