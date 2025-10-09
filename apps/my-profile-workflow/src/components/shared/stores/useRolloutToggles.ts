import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export enum RolloutToggles {
	Survey = 'SELFCHECKIN_PATIENT_SURVEY',
	FamilyHistory = 'SELFCHECKIN_FAMILYHISTORY',
	Allergies = 'SELFCHECKIN_ALLERGIES',
	GynHistory = 'SELFCHECKIN_GYNHISTORY',
	MedicalHistory = 'SELFCHECKIN_MEDICALHISTORY',
	HtiUpdates = 'SCIPW_1492_HTI1_UPDATES',
	InsuranceOnDemand = 'ptpayh-3019-insurance-on-demand',
	AutomatedScreenerDelivery = 'SCIPI_1763_PRD_AutomatedScreenerDelivery',
}

type RolloutToggle = { [key in RolloutToggles]: boolean };
const generateToggles = (value: boolean) => ({
	[RolloutToggles.Survey]: value,
	[RolloutToggles.FamilyHistory]: value,
	[RolloutToggles.Allergies]: value,
	[RolloutToggles.GynHistory]: value,
	[RolloutToggles.MedicalHistory]: value,
	[RolloutToggles.HtiUpdates]: value,
	[RolloutToggles.InsuranceOnDemand]: value,
	[RolloutToggles.AutomatedScreenerDelivery]: value,
});

export const defaultRolloutToggles: RolloutToggle = generateToggles(false);
export const allRolloutTogglesEnabled: RolloutToggle = generateToggles(true);

interface RolloutToggleStore {
	hasRolloutToggle: (toggleKey: RolloutToggles) => boolean;
	isToggleOn: (toggleKey: RolloutToggles | undefined) => boolean;
	rolloutToggles: RolloutToggle;
	setRolloutToggles: (rolloutToggles: RolloutToggle) => void;
	setToggle: (toggleKey: RolloutToggles, enabled: boolean) => void;
}

const useRolloutToggles = create<RolloutToggleStore>()(
	immer((set, get) => ({
		hasRolloutToggle: (toggleKey) => toggleKey in get().rolloutToggles,
		isToggleOn: (toggleKey) =>
			Boolean(
				!toggleKey ||
					!get().hasRolloutToggle(toggleKey) ||
					get().rolloutToggles[toggleKey]
			),
		rolloutToggles: defaultRolloutToggles,
		setRolloutToggles: (rolloutToggles) => {
			set((state) => {
				state.rolloutToggles = rolloutToggles;
			});
		},
		setToggle: (toggleKey, enabled) => {
			set((state) => {
				state.rolloutToggles[toggleKey] = enabled;
			});
		},
	}))
);

export default useRolloutToggles;
