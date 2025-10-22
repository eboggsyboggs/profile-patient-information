import type { MockedResponse } from '@apollo/client/testing';
import GET_ROLLOUT_TOGGLES from '~queries/rolloutToggles';
import { RolloutToggles } from '~shared/stores/useRolloutToggles';
import type { RolloutToggle } from '~types/shared';

export const MOCK_TOGGLES: RolloutToggle[] = [
	{
		enabled: true,
		name: RolloutToggles.Survey,
	},
	{
		enabled: true,
		name: RolloutToggles.FamilyHistory,
	},
	{
		enabled: true,
		name: RolloutToggles.Allergies,
	},
	{
		enabled: true,
		name: RolloutToggles.GynHistory,
	},
	{
		enabled: true,
		name: RolloutToggles.MedicalHistory,
	},
	{
		enabled: true,
		name: RolloutToggles.HtiUpdates,
	},
	{
		enabled: true,
		name: RolloutToggles.InsuranceOnDemand,
	},
	{
		enabled: true,
		name: RolloutToggles.AutomatedScreenerDelivery,
	},
];

const GET_ROLLOUT_TOGGLES_MOCK: MockedResponse = {
	request: {
		query: GET_ROLLOUT_TOGGLES,
	},
	result: {
		data: {
			getRolloutToggles: MOCK_TOGGLES,
		},
	},
};

export default GET_ROLLOUT_TOGGLES_MOCK;
