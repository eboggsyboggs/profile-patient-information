import { QueryHookOptions, useQuery } from '@apollo/client';
import { useEffect } from 'react';
import GET_ROLLOUT_TOGGLES from '~queries/rolloutToggles';
import useRolloutToggles, {
	RolloutToggles,
} from '~shared/stores/useRolloutToggles';
import type { RolloutToggle } from '~types/shared';

interface RolloutToggleQueryInput {
	jwt?: string;
	skip?: boolean;
}

const useRolloutToggleQuery = (props?: RolloutToggleQueryInput) => {
	const { setToggle } = useRolloutToggles();

	const options: QueryHookOptions = { skip: props?.skip };
	if (props?.jwt) {
		options.context = { bearerToken: props.jwt };
	}

	const { called, data, loading } = useQuery(GET_ROLLOUT_TOGGLES, options);

	useEffect(() => {
		if (called && !loading && data?.getRolloutToggles) {
			data.getRolloutToggles.forEach((toggle: RolloutToggle) => {
				setToggle(toggle.name as RolloutToggles, toggle.enabled);
			});
		}
	}, [called, loading, data]);

	return { loading: called && loading };
};

export default useRolloutToggleQuery;
