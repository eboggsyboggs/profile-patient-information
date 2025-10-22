import GridCol from '@athena/spark/GridCol';
import GridRow from '@athena/spark/GridRow';
import RadioGroup from '@athena/spark/RadioGroup';
import Select from '@athena/spark/Select';
import React from 'react';
import { useTranslation } from 'react-i18next';
import PhoneNumber from '~shared/inputs/PhoneNumber';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { phoneNumberValidator } from '~shared/inputs/util/validators';
import FormFieldLabelWithInfo from '~shared/misc/FormFieldLabelWithInfo';
import {
	HomePhone,
	MobilePhone,
	PhoneConsent,
	PhoneInfoProps,
} from '~types/shared';

const PhoneInfo: React.FC<PhoneInfoProps> = (props) => {
	const { phoneInfo, errorsState, setErrorsState, setVal } = props;
	const { t } = useTranslation();

	const setPhoneNumberError = (error: string) => {
		setErrorsState((prevErrorsState) => ({
			...prevErrorsState,
			phoneNumber: error,
		}));
	};

	const setPhoneConsentError = (prop: string, error: string) => {
		setErrorsState((prevErrorsState) => ({
			...prevErrorsState,
			[prop]: error,
		}));
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.value);
		setPhoneConsentError(e.target.id, '');
	};

	const phoneNumber =
		phoneInfo.phoneType === MobilePhone
			? phoneInfo.mobilePhone
			: phoneInfo.homePhone;

	const consentToCallLabel = (
		<FormFieldLabelWithInfo
			amplitudeEventAction='AutomatedCallTooltip'
			id='consentToCall'
			text={t('CONSENT_TO_CALL')}
			tooltipText={`${t('CONSENT_TO_CALL_TEXT', { option: t('YES') })}`}
		/>
	);

	const consentToTextLabel = (
		<FormFieldLabelWithInfo
			amplitudeEventAction='TextAlertTooltip'
			id='consentToText'
			text={t('CONSENT_TO_TEXT')}
			tooltipText={`${t('CONSENT_TO_TEXT_TEXT', { option: t('YES') })}`}
		/>
	);

	return (
		<>
			<GridRow
				className='selectInputRow preventFullWidth fe_u_margin--bottom-medium'
				nested>
				<GridCol className='leftCol' width={{ large: 6, medium: 6, small: 6 }}>
					<PhoneNumber
						id='primaryPhone'
						ariaLabel={t('PRIMARY_PHONE')}
						labelText={t('PRIMARY_PHONE')}
						value={phoneNumber}
						setValue={(value) => setVal(phoneInfo.phoneType, value)}
						error={errorsState.phoneNumber}
						setError={setPhoneNumberError}
						required
					/>
				</GridCol>
				<GridCol className='rightCol' width={{ large: 6, medium: 6, small: 6 }}>
					<RequiredFormField
						ariaLabel={t('PHONE_TYPE')}
						id='phoneType'
						label={t('PHONE_TYPE')}
						value={phoneInfo.phoneType}
						placeholder={`- ${t('SELECT')} -`}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							handleChange(e);
							const phoneVal = MobilePhone
								? phoneInfo.mobilePhone
								: phoneInfo.homePhone;
							const error = phoneVal ? phoneNumberValidator(phoneVal) : '';
							setPhoneNumberError(error);
						}}
						inputAs={Select}
						options={[
							{ text: t('HOME'), value: HomePhone },
							{ text: t('MOBILE'), value: MobilePhone },
						]}
						required
					/>
				</GridCol>
			</GridRow>
			{phoneInfo.phoneType !== HomePhone && (
				<RequiredFormField
					id='consentToCall'
					className='noLabel'
					inputAs={RadioGroup}
					label={consentToCallLabel}
					ariaLabel={t('CONSENT_TO_CALL')}
					// RadioGroup doesn't handle booleans as values so I had to improvise
					options={[
						{ text: t('YES'), value: PhoneConsent.Yes },
						{ text: t('NO'), value: PhoneConsent.No },
					]}
					error={errorsState.consentToCall}
					layout='large'
					// RadioGroups wont allow empty strings...
					value={phoneInfo.consentToCall || ''}
					// RadioGroup from spark modifies the id for every option ${id}-option-${index}
					// We should set the key for the state manually here
					onChange={(e) => {
						setVal('consentToCall', e.target.value);
						setPhoneConsentError('consentToCall', '');
					}}
					required={phoneInfo.phoneType === MobilePhone}
					hideRequiredMarker
				/>
			)}
			{phoneInfo.phoneType !== HomePhone && (
				<RequiredFormField
					id='consentToText'
					className='noLabel'
					inputAs={RadioGroup}
					label={consentToTextLabel}
					ariaLabel={t('CONSENT_TO_TEXT')}
					options={[
						{ text: t('YES'), value: PhoneConsent.Yes },
						{ text: t('NO'), value: PhoneConsent.No },
					]}
					error={errorsState.consentToText}
					layout='large'
					value={phoneInfo.consentToText || ''}
					// RadioGroup from spark modifies the id for every option ${id}-option-${index}
					// We should set the key for the state manually here
					onChange={(e) => {
						setVal('consentToText', e.target.value);
						setPhoneConsentError('consentToText', '');
					}}
					required={phoneInfo.phoneType === MobilePhone}
					hideRequiredMarker
				/>
			)}
		</>
	);
};

export default PhoneInfo;
