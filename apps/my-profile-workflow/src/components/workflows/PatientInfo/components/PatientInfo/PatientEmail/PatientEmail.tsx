import Checkbox from '@athena/spark/Checkbox';
import cx from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import useDisabledTooltip from '~shared/hooks/useDisabledTooltip';
import Email from '~shared/inputs/Email';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import FormFieldLabelWithInfo from '~shared/misc/FormFieldLabelWithInfo';
import { PatientInfoProps } from '~types/shared';
import styles from './PatientEmail.module.scss';

const PatientEmail = ({
	info,
	errorsState,
	setErrorsState,
	setVal,
}: PatientInfoProps): JSX.Element => {
	const { t } = useTranslation();
	const tooltip = useDisabledTooltip();

	const setEmailError = (error: string) => {
		setErrorsState((prevErrorsState) => ({
			...prevErrorsState,
			email: error,
		}));
	};

	const emailLabel = (
		<FormFieldLabelWithInfo
			amplitudeEventAction='EmailTooltip'
			id='email'
			text={t('EMAIL')}
			tooltipText="We'll use your email to send you appointment reminders, test results, and other important health information."
		/>
	);

	const disabled = info.disableEmail || info.noEmail;
	return (
		<section className={cx({ [styles.fieldWithCheckbox]: !info.disableEmail })}>
			<Email
				id='email'
				ariaLabel={t('EMAIL')}
				labelText={emailLabel}
				value={info.email}
				className={cx({ [styles.checkboxUnder]: !info.disableEmail })}
				setValue={(value: string) => setVal('email', value)}
				error={t(errorsState.email)}
				setError={setEmailError}
				disabled={disabled}
				required={!disabled}
				inputAs={tooltip(info.disableEmail, t('EMAIL'))}
			/>
			{!info.disableEmail && (
				<RequiredFormField
					ariaLabel={t('NO_EMAIL')}
					id='noEmail'
					className={styles.noTopPadding}
					inputAs={Checkbox}
					description={t('NO_EMAIL')}
					checked={info.noEmail}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
						setVal('noEmail', e.target.checked);
						setVal('email', '');
						setEmailError('');
					}}
				/>
			)}
		</section>
	);
};

export default PatientEmail;
