import RadioGroup from '@athena/spark/RadioGroup';
import Select from '@athena/spark/Select';
import useIsMobile from '@athena/spark/useIsMobile';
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
import styles from './PhoneInfoWithRow.module.scss';

const PhoneInfoWithRow: React.FC<PhoneInfoProps> = (props) => {
	const { phoneInfo, errorsState, setErrorsState, setVal } = props;
	const { t } = useTranslation();
	const isMobile = useIsMobile();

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
			{/* Desktop: Primary phone and phone type in same row */}
			<div className={styles.phoneTypeRow}>
				<div className={styles.phoneField}>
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
				</div>
				<div className={styles.typeField}>
					<RequiredFormField
						id='phoneType'
						ariaLabel={t('PHONE_TYPE')}
						label={t('PHONE_TYPE')}
						value={phoneInfo.phoneType}
						onChange={handleChange}
						inputAs={Select}
						options={[
							{ value: MobilePhone, text: t('MOBILE') },
							{ value: HomePhone, text: t('HOME') },
						]}
						required
					/>
				</div>
			</div>

			<RadioGroup
				id='consentToCall'
				label={consentToCallLabel as any}
				name='consentToCall'
				onChange={handleChange as any}
				options={[
					{ label: t('YES'), value: PhoneConsent.Yes },
					{ label: t('NO'), value: PhoneConsent.No },
				]}
				value={phoneInfo.consentToCall}
				error={t(errorsState.consentToCall)}
				required
			/>
			<RadioGroup
				id='consentToText'
				label={consentToTextLabel as any}
				name='consentToText'
				onChange={handleChange as any}
				options={[
					{ label: t('YES'), value: PhoneConsent.Yes },
					{ label: t('NO'), value: PhoneConsent.No },
				]}
				value={phoneInfo.consentToText}
				error={t(errorsState.consentToText)}
				required
			/>
		</>
	);
};

export default PhoneInfoWithRow;
