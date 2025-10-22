import { ToastProps } from '@athena/spark/Toast';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface ToastStore {
	toast: ToastProps | null;
	setToast: (toast: ToastProps | null) => void;
}

const useToast = create<ToastStore>()(
	immer((set) => ({
		setToast: (toast) => {
			set((state: ToastStore) => {
				state.toast = toast;
			});
		},
		toast: null,
	}))
);

export default useToast;
