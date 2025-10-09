import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { EmptyPatient } from '~mocks/patient';
import type { Patient } from '~types/shared';

interface PatientStore {
	patient: Patient;
	setPatient: (patient: Patient) => void;
}

const usePatient = create<PatientStore>()(
	immer((set) => ({
		patient: EmptyPatient,
		setPatient: (patient) => {
			set((state) => {
				state.patient = patient;
			});
		},
	}))
);

export default usePatient;
