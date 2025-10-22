import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { setupI18nForTesting } from '~i18n';
import { convertDateToUX } from '~lib/format';
import patient from '~mocks/patient';
import { DateErrors, birthDateValidator } from '~shared/inputs/util/validators';
import Date from './Date';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

const labelText = t('DOB');
const dateText = new RegExp(labelText, 'i');
const dateErrorText = new RegExp(t(DateErrors.InvalidFormat), 'i');

interface DateControllerProps {
  date: string;
}

const DateController: React.FC<DateControllerProps> = (props) => {
  const { date } = props;
  const [dateVal, setDateVal] = useState(date);
  const [dateError, setDateError] = useState('');
  return (
    <Date
      id="date"
      ariaLabel={labelText}
      value={dateVal}
      error={dateError}
      setValue={setDateVal}
      setError={setDateError}
      labelText={labelText}
      layout="large"
      required
      validator={birthDateValidator}
    />
  );
};

interface RenderPageProps {
  date?: string;
}

const renderPage = (props?: RenderPageProps) => {
  const date = props?.date || convertDateToUX(patient.info.birthDate);
  return render(<DateController date={date} />);
};

const getDate = () => screen.getByRole('textbox', { name: dateText });
const getDateVal = () => (getDate() as HTMLInputElement).value;

describe('Date', () => {
  test('containers render', () => {
    renderPage();
    expect(getDate()).toBeVisible();
  });

  test('autofills patient data', () => {
    renderPage();
    expect(getDateVal()).toBe(convertDateToUX(patient.info.birthDate));
  });

  test('state is working', () => {
    renderPage({ date: '0' });
    userEvent.type(getDate(), '5-17-1990');
    expect(getDateVal()).toBe('05-17-1990');
  });

  test('no error with valid date', () => {
    renderPage();
    fireEvent.blur(getDate());
    expect(screen.queryByText(dateErrorText)).not.toBeInTheDocument();
  });

  test('error with invalid date', () => {
    renderPage({ date: '05-17-199' });
    fireEvent.blur(getDate());
    expect(screen.getByRole('alert')).toBeVisible();
  });

  test('error disappears with valid date', () => {
    renderPage({ date: '05-17-199' });
    fireEvent.blur(getDate());
    expect(screen.getByRole('alert')).toBeVisible();
    userEvent.type(getDate(), '0');
    fireEvent.blur(getDate());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
