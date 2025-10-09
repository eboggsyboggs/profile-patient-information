import FormField from '@athena/spark/FormField';
import React from 'react';
import { useTranslation } from 'react-i18next';
import useDisabledTooltip from '~shared/hooks/useDisabledTooltip';
import Date from '~shared/inputs/Date';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { birthDateValidator } from '~shared/inputs/util/validators';
import FormFieldLabelWithInfo from '~shared/misc/FormFieldLabelWithInfo';
import { PatientInfoProps } from '~types/shared';
import PatientEmail from './PatientEmail';

const PatientInfo = ({
	info,
	errorsState,
	setErrorsState,
	setVal,
}: PatientInfoProps): JSX.Element => {
	const { t } = useTranslation();
	const tooltip = useDisabledTooltip();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.value);
	};

	const setBirthDateError = (error: string) => {
		setErrorsState((prevErrorsState) => ({
			...prevErrorsState,
			birthDate: error,
		}));
	};

	const firstNameUsedLabel = (
		<FormFieldLabelWithInfo
			amplitudeEventAction='FirstNameUsedTooltip'
			id='firstNameUsed'
			text={t('FIRST_NAME_USED')}
			tooltipText={`${t('FIRST_NAME_USED_TOOLTIP')}`}
		/>
	);

	return (
		<>
			<RequiredFormField
				autoComplete='given-name'
				id='firstName'
				ariaLabel={t('FIRST_NAME')}
				label={t('FIRST_NAME')}
				value={info.firstName}
				onChange={handleChange}
				disabled={info.disableFirstName}
				required={!info.disableFirstName}
				inputAs={tooltip(info.disableFirstName, t('FIRST_NAME'))}
			/>
			<FormField
				autoComplete='nickname'
				id='firstNameUsed'
				className='fe_u_margin--bottom-medium noLabel'
				label={firstNameUsedLabel}
				ariaLabel={t('FIRST_NAME_USED')}
				value={info.firstNameUsed}
				onChange={handleChange}
			/>
			<RequiredFormField
				autoComplete='family-name'
				id='lastName'
				ariaLabel={t('LAST_NAME')}
				label={t('LAST_NAME')}
				value={info.lastName}
				onChange={handleChange}
				disabled={info.disableLastName}
				required={!info.disableLastName}
				inputAs={tooltip(info.disableLastName, t('LAST_NAME'))}
			/>
			<Date
				autoComplete='bday'
				id='birthDate'
				ariaLabel={t('DOB')}
				labelText={t('DOB')}
				layout='large'
				value={info.birthDate}
				setValue={(value: string) => setVal('birthDate', value)}
				error={errorsState.birthDate}
				setError={setBirthDateError}
				required
				validator={birthDateValidator}
			/>
			<PatientEmail
				info={info}
				errorsState={errorsState}
				setErrorsState={setErrorsState}
				setVal={setVal}
			/>
		</>
	);
};

export default PatientInfo;
