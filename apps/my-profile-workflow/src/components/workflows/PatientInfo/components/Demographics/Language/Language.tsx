import Checkbox from '@athena/spark/Checkbox';
import FormField from '@athena/spark/FormField';
import Select from '@athena/spark/Select';
import cx from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { AvailableLanguages } from '~i18n';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { DemographicsProps } from '~types/shared';
import styles from '../../Demographics/Demographics.module.scss';

const Language: React.FC<DemographicsProps> = ({
	demographics,
	demographicsFields,
	setVal,
}) => {
	const { t, i18n } = useTranslation();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.value);
	};

	const handleDeclineLanguage = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.checked);
		setVal('language', '');
	};

	return (
		<section className={styles.fieldWithCheckbox}>
			<RequiredFormField
				id='language'
				className={cx('selectStyling preventFullWidth', styles.checkboxUnder)}
				disabled={demographics.declineLanguage}
				ariaLabel={t('PREFERRED_LANGUAGE')}
				label={t('PREFERRED_LANGUAGE')}
				value={demographics.language}
				placeholder={`- ${t('SELECT')} -`}
				onChange={handleChange}
				inputAs={Select}
				options={
					demographicsFields.languages[
						i18n.resolvedLanguage as AvailableLanguages
					]
				}
				required={!demographics.declineLanguage}
			/>
			<FormField
				id='declineLanguage'
				className={styles.noTopPadding}
				inputAs={Checkbox}
				description={t('PREFER_NOT_TO_ANSWER')}
				checked={demographics.declineLanguage}
				onChange={handleDeclineLanguage}
			/>
		</section>
	);
};

export default Language;
