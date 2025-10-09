import Checkbox from '@athena/spark/Checkbox';
import FormField from '@athena/spark/FormField';
import MultiSelect from '@athena/spark/Multiselect';
import cx from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { AvailableLanguages } from '~i18n';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { DemographicsProps } from '~types/shared';
import { RACE_FIELD } from '~workflows/PatientInfo/PatientInfoPage';
import styles from '../../Demographics/Demographics.module.scss';

const Races: React.FC<DemographicsProps> = ({
	demographics,
	demographicsFields,
	setVal,
}) => {
	const { t, i18n } = useTranslation();

	const handleMultiSelectChange = (e: any) => {
		const newVal = e.target.value
			? e.target.value.map((x: any) => x.value)
			: [];
		setVal(e.target.id, newVal);
	};

	const handleDeclineRace = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.checked);
		setVal(RACE_FIELD, null);
	};

	const races =
		demographicsFields.races[i18n.resolvedLanguage as AvailableLanguages];

	const raceValues = races.filter((race) =>
		demographics.races?.includes(race.value)
	);

	return (
		<section className={styles.fieldWithCheckbox}>
			<RequiredFormField
				id={RACE_FIELD}
				className={cx('selectStyling preventFullWidth', styles.checkboxUnder)}
				disabled={demographics.declineRace}
				ariaLabel={t('RACE')}
				label={t('RACE')}
				value={raceValues}
				placeholder={`- ${t('SELECT')} -`}
				onChange={handleMultiSelectChange}
				inputAs={MultiSelect}
				options={races}
				noOptionsMessage={t('NO_OPTIONS')}
				required={!demographics.declineRace}
			/>
			<FormField
				id='declineRace'
				className={styles.noTopPadding}
				inputAs={Checkbox}
				description={t('PREFER_NOT_TO_ANSWER')}
				checked={demographics.declineRace}
				onChange={handleDeclineRace}
			/>
		</section>
	);
};

export default Races;
