import Checkbox from '@athena/spark/Checkbox';
import FormField from '@athena/spark/FormField';
import MultiSelect from '@athena/spark/Multiselect';
import Select from '@athena/spark/Select';
import cx from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { AvailableLanguages } from '~i18n';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { DemographicsProps } from '~types/shared';
import { hispanicOrLatino } from '~workflows/PatientInfo/constants';
import { ETHNICITY_FIELD } from '~workflows/PatientInfo/PatientInfoPage';
import styles from '../../Demographics/Demographics.module.scss';

const Ethnicities: React.FC<DemographicsProps> = ({
	demographics,
	demographicsFields,
	setVal,
}) => {
	const { t, i18n } = useTranslation();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.value);
		if (e.target.value !== hispanicOrLatino) setVal(ETHNICITY_FIELD, null);
	};

	const handleMultiSelectChange = (e: any) => {
		const newVal = e.target.value
			? e.target.value.map((x: any) => x.value)
			: [];
		setVal(e.target.id, newVal);
	};

	const handleDeclineEthnicity = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.checked);
		setVal(ETHNICITY_FIELD, null);
		setVal('ethnicityGroup', '');
	};

	const ethnicities =
		demographicsFields.ethnicities[i18n.resolvedLanguage as AvailableLanguages];

	const ethnicityValues = ethnicities.filter((ethnicity) =>
		demographics.ethnicities?.includes(ethnicity.value)
	);

	const isHispanicOrLatino = demographics.ethnicityGroup === hispanicOrLatino;

	return (
		<section className={styles.fieldWithCheckbox}>
			<RequiredFormField
				id='ethnicityGroup'
				className={cx('selectStyling preventFullWidth', styles.checkboxUnder)}
				disabled={demographics.declineEthnicity}
				ariaLabel={t('HISPANIC_OR_LATINO')}
				label={t('HISPANIC_OR_LATINO')}
				value={demographics.ethnicityGroup}
				placeholder={`- ${t('SELECT')} -`}
				onChange={handleChange}
				inputAs={Select}
				options={
					demographicsFields.ethnicityGroups[
						i18n.resolvedLanguage as AvailableLanguages
					]
				}
				noOptionsMessage={t('NO_OPTIONS')}
				required={!demographics.declineEthnicity}
			/>
			{isHispanicOrLatino && (
				<RequiredFormField
					id={ETHNICITY_FIELD}
					className={cx(
						'selectStyling preventFullWidth',
						styles.noTopPadding,
						styles.checkboxUnder
					)}
					disabled={demographics.declineEthnicity}
					label={t('ETHNICITY')}
					ariaLabel={t('ETHNICITY')}
					value={ethnicityValues}
					placeholder={`- ${t('SELECT')} -`}
					onChange={handleMultiSelectChange}
					inputAs={MultiSelect}
					options={ethnicities}
					noOptionsMessage={t('NO_OPTIONS')}
					required={!demographics.declineEthnicity || isHispanicOrLatino}
				/>
			)}
			<FormField
				id='declineEthnicity'
				className={styles.noTopPadding}
				inputAs={Checkbox}
				description={t('PREFER_NOT_TO_ANSWER')}
				checked={demographics.declineEthnicity}
				onChange={handleDeclineEthnicity}
			/>
		</section>
	);
};

export default Ethnicities;
