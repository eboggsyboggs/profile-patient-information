import { formatEthnicityGroups, formatValueSets } from '@/lib/format';
import { ValueSets } from '@/types/shared';
import { useQuery } from '@apollo/client';
import { useEffect, useState } from 'react';
import { EmptyValueSets } from '~mocks/valueSets';
import { GET_VALUE_SETS } from '~queries/valueSets';

const useValueSetsQuery = () => {
	const { loading, data } = useQuery<ValueSets>(GET_VALUE_SETS);
	const [demographicsFields, setDemographicsFields] = useState(EmptyValueSets);

	useEffect(() => {
		if (!loading && data) {
			setDemographicsFields({
				ethnicities: {
					en: formatValueSets(data.ethnicities.en),
					es: formatValueSets(data.ethnicities.es),
				},
				ethnicityGroups: formatEthnicityGroups(data.ethnicityGroups),
				genders: {
					en: formatValueSets(data.genders.en),
					es: formatValueSets(data.genders.es),
				},
				languages: {
					en: formatValueSets(data.languages.en),
					es: formatValueSets(data.languages.es),
				},
				maritalStatuses: {
					en: formatValueSets(data.maritalStatuses.en),
					es: formatValueSets(data.maritalStatuses.es),
				},
				orientations: {
					en: formatValueSets(data.orientations.en),
					es: formatValueSets(data.orientations.es),
				},
				pronouns: {
					en: formatValueSets(data.pronouns.en),
					es: formatValueSets(data.pronouns.es),
				},
				races: {
					en: formatValueSets(data.races.en),
					es: formatValueSets(data.races.es),
				},
				sexes: {
					en: formatValueSets(data.sexes.en),
					es: formatValueSets(data.sexes.es),
				},
			});
		}
	}, [data, loading]);

	return { loading, demographicsFields };
};

export default useValueSetsQuery;
