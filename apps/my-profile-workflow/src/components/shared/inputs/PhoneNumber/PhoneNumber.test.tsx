import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { setupI18nForTesting } from '~i18n';
import { convertPhoneToUX } from '~lib/format';
import patient from '~mocks/patient';
import { PhoneNumberErrors } from '~shared/inputs/util/validators/phoneValidator/phoneNumberValidator';
import PhoneNumber from './PhoneNumber';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const labelText = t('PRIMARY_PHONE');
const phoneNumberText = new RegExp(labelText, 'i');
const phoneNumberErrorText = new RegExp(t(PhoneNumberErrors.InvalidFormat), 'i');

interface PhoneNumberControllerProps {
  phoneNumber: string;
}

const PhoneNumberController: React.FC<PhoneNumberControllerProps> = (props) => {
  const { phoneNumber } = props;
  const [phoneNumberVal, setPhoneNumberVal] = useState(phoneNumber);
  const [phoneNumberError, setPhoneNumberError] = useState('');

  return (
    <PhoneNumber
      ariaLabel={labelText}
      id="phoneNumber"
      value={phoneNumberVal}
      error={phoneNumberError}
      setValue={setPhoneNumberVal}
      setError={setPhoneNumberError}
      labelText={labelText}
      required
    />
  );
};

const defaultProps = {
  phoneNumber: convertPhoneToUX(patient.phone.mobilePhone),
};

interface RenderPageProps {
  phoneNumber?: string;
}

const renderPage = (props?: RenderPageProps) => {
  const phoneNumber = props?.phoneNumber || defaultProps.phoneNumber;
  return render(<PhoneNumberController phoneNumber={phoneNumber} />);
};

describe('PhoneNumber', () => {
  const getPhoneNumber = () => screen.getByRole('textbox', { name: phoneNumberText });
  const getPhoneNumberVal = () => (getPhoneNumber() as HTMLInputElement).value;

  test('containers render', () => {
    renderPage();
    expect(getPhoneNumber()).toBeVisible();
  });

  test('autofills patient data', () => {
    renderPage();
    expect(getPhoneNumberVal()).toBe(convertPhoneToUX(patient.phone.mobilePhone));
  });

  test('state is working', () => {
    renderPage({ phoneNumber: '1' });
    userEvent.type(getPhoneNumber(), '2');
    expect(getPhoneNumberVal()).toBe('(12');
  });

  test('no error with valid phoneNumber', () => {
    renderPage();
    fireEvent.blur(getPhoneNumber());
    expect(screen.queryByText(phoneNumberErrorText)).not.toBeInTheDocument();
  });

  test('error with invalid phoneNumber', () => {
    renderPage({ phoneNumber: '(661) 513-922' });
    fireEvent.blur(getPhoneNumber());
    expect(screen.getByRole('alert')).toBeVisible();
  });

  test('error disappears with valid phoneNumber', () => {
    renderPage({ phoneNumber: '(661) 513-922' });
    fireEvent.blur(getPhoneNumber());
    expect(screen.getByRole('alert')).toBeVisible();
    userEvent.type(getPhoneNumber(), '2');
    fireEvent.blur(getPhoneNumber());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
