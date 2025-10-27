import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import MockPatient from '~mocks/patient';
import type { Patient } from '~types/shared';

interface PatientStore {
	patient: Patient;
	setPatient: (patient: Patient) => void;
}

const usePatient = create<PatientStore>()(
	immer((set) => ({
		patient: MockPatient,
		setPatient: (patient) => {
			set((state) => {
				state.patient = patient;
			});
		},
	}))
);

export default usePatient;
