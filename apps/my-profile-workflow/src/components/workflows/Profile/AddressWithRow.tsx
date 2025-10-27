import FormField from '@athena/spark/FormField';
import Select from '@athena/spark/Select';
import useIsMobile from '@athena/spark/useIsMobile';
import React from 'react';
import { useTranslation } from 'react-i18next';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { AddressProps } from '~types/shared';
import { STATES_OPTIONS } from '~workflows/PatientInfo/constants';
import postalCodeValidator from '~workflows/PatientInfo/validators';
import styles from './AddressWithRow.module.scss';

const AddressWithRow: React.FC<AddressProps> = (props) => {
	const { t } = useTranslation();
	const { address, errorsState, setErrorsState, setVal } = props;
	const isMobile = useIsMobile();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.value);
	};

	const checkPostalCodeError = (value: string) => {
		const thisError = value ? postalCodeValidator(value) : '';
		setErrorsState((prevErrorsState) => ({
			...prevErrorsState,
			postalCode: thisError,
		}));
	};

	const postalCodeMask = (value: string) => {
		if (value.length > 5) {
			return [/\d/, /\d/, /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/];
		} else {
			return [/\d/, /\d/, /\d/, /\d/, /\d/];
		}
	};

	return (
		<>
			<RequiredFormField
				autoComplete='address-line1'
				id='line'
				className='fe_u_margin--bottom-small'
				ariaLabel={t(t('MAILING_ADDRESS'))}
				label={t(t('MAILING_ADDRESS'))}
				value={address.line}
				onChange={handleChange}
				required
			/>
			<FormField
				autoComplete='address-line2'
				id='unit'
				className='fe_u_margin--bottom-medium noLabelInput'
				placeholder={t('UNIT_PLACEHOLDER')}
				ariaLabel={t('UNIT')}
				label={t('UNIT')}
				value={address.unit}
				onChange={handleChange}
			/>
			<RequiredFormField
				autoComplete='address-level3'
				id='city'
				ariaLabel={t(t('CITY'))}
				label={t(t('CITY'))}
				value={address.city}
				onChange={handleChange}
				required
			/>
			
			{/* Desktop: State and ZIP in same row */}
			<div className={styles.stateZipRow}>
				<div className={styles.stateField}>
					<RequiredFormField
						autoComplete='address-level2'
						id='state'
						className='selectStyling'
						ariaLabel={t(t('STATE'))}
						label={t(t('STATE'))}
						placeholder={`- ${t('SELECT')} -`}
						value={address.state}
						onChange={handleChange}
						inputAs={Select}
						options={STATES_OPTIONS}
						required
					/>
				</div>
				<div className={styles.zipField}>
					<RequiredFormField
						autoComplete='postal-code'
						id='postalCode'
						mask={postalCodeMask}
						placeholder=''
						ariaLabel={t(t('POSTAL_CODE'))}
						label={t(t('POSTAL_CODE'))}
						value={address.postalCode}
						onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
							handleChange(e);
							if (errorsState.postalCode) checkPostalCodeError(e.target.value);
						}}
						onBlur={(e) => checkPostalCodeError(e.target.value)}
						error={t(errorsState.postalCode)}
						required
					/>
				</div>
			</div>
		</>
	);
};

export default AddressWithRow;
