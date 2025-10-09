import { QueryHookOptions, useQuery } from '@apollo/client';
import { useEffect } from 'react';
import GET_PATIENT from '~queries/patient';
import usePatient from '~shared/stores/usePatient';

interface PatientQueryInput {
	jwt?: string;
}

const usePatientQuery = (props?: PatientQueryInput) => {
	const { setPatient } = usePatient();

	const options: QueryHookOptions = {};
	if (props?.jwt) {
		options.context = { bearerToken: props.jwt };
	}

	const { loading, data, refetch } = useQuery(GET_PATIENT, options);

	useEffect(() => {
		if (!loading && data?.getPatient) {
			setPatient(data.getPatient);
		}
	}, [data, loading]);

	return { loading, refetch };
};

export default usePatientQuery;
