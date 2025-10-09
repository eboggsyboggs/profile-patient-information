import { AlertType } from '@athena/spark';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface AlertDetails {
	readonly headerKey?: string;
	readonly messageKey?: string;
	readonly type?: AlertType;
}

interface AlertStore {
	alert: AlertDetails | null;
	setAlert: (alert: AlertDetails | null, logMessage?: string | unknown) => void;
}

const useAlert = create<AlertStore>()(
	immer((set) => ({
		alert: null,
		setAlert: (alert, logMessage) => {
			set((state) => {
				state.alert = alert;
			});
		},
	}))
);

export default useAlert;
