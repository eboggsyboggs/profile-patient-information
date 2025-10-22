import useValueSetsQuery from '@/components/shared/hooks/useValueSetsQuery';
import React from 'react';
import Loader from '~shared/misc/Loader';
import { DemographicsCardProps } from '~types/shared';
import Demographics from '../Demographics';
import Sogi from '../Sogi';

const DemographicsCard: React.FC<DemographicsCardProps> = ({
	patientInfo,
	setPatientInfo,
}) => {
	const { loading, demographicsFields } = useValueSetsQuery();

	const setDemographicsVal = (prop: string, value: any) => {
		return setPatientInfo((prevPersonalInfo) => ({
			...prevPersonalInfo,
			demographics: {
				...prevPersonalInfo.demographics,
				[prop]: value,
			},
		}));
	};

	const setSOGIVal = (prop: string, value: any) => {
		return setPatientInfo((prevPersonalInfo) => ({
			...prevPersonalInfo,
			sogi: {
				...prevPersonalInfo.sogi,
				[prop]: value,
			},
		}));
	};

	if (loading) return <Loader name='Demographics' />;

	return (
		<section>
			<Demographics
				demographics={patientInfo.demographics}
				demographicsFields={demographicsFields}
				setVal={setDemographicsVal}
			/>
			<Sogi
				sogi={patientInfo.sogi}
				demographicsFields={demographicsFields}
				setVal={setSOGIVal}
			/>
		</section>
	);
};

export default DemographicsCard;
