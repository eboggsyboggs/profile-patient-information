import FormField from '@athena/spark/FormField';
import GridCol from '@athena/spark/GridCol';
import GridRow from '@athena/spark/GridRow';
import Select from '@athena/spark/Select';
import React from 'react';
import { useTranslation } from 'react-i18next';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { AddressProps } from '~types/shared';
import { STATES_OPTIONS } from '~workflows/PatientInfo/constants';
import postalCodeValidator from '~workflows/PatientInfo/validators';

const Address: React.FC<AddressProps> = (props) => {
	const { t } = useTranslation();
	const { address, errorsState, setErrorsState, setVal } = props;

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
			<GridRow className='selectInputRow preventFullWidth' nested>
				<GridCol className='leftCol' width={{ large: 6, medium: 6, small: 6 }}>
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
				</GridCol>
				<GridCol className='rightCol' width={{ large: 6, medium: 6, small: 6 }}>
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
				</GridCol>
			</GridRow>
		</>
	);
};

export default Address;
