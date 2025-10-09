import Select from '@athena/spark/Select';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { AvailableLanguages } from '~i18n';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import { DemographicsProps } from '~types/shared';
import Ethnicities from './Ethnicities';
import Language from './Language';
import Races from './Races';

const Demographics: React.FC<DemographicsProps> = ({
	demographics,
	demographicsFields,
	setVal,
}) => {
	const { t, i18n } = useTranslation();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.value);
	};

	return (
		<>
			<Language
				demographics={demographics}
				demographicsFields={demographicsFields}
				setVal={setVal}
			/>
			<Races
				demographics={demographics}
				demographicsFields={demographicsFields}
				setVal={setVal}
			/>
			<Ethnicities
				demographics={demographics}
				demographicsFields={demographicsFields}
				setVal={setVal}
			/>
			<RequiredFormField
				id='maritalStatus'
				className='selectStyling preventFullWidth'
				ariaLabel={t('MARITAL_STATUS')}
				label={t('MARITAL_STATUS')}
				value={demographics.maritalStatus}
				placeholder={`- ${t('SELECT')} -`}
				onChange={handleChange}
				inputAs={Select}
				options={
					demographicsFields.maritalStatuses[
						i18n.resolvedLanguage as AvailableLanguages
					]
				}
				required
			/>
		</>
	);
};

export default Demographics;
