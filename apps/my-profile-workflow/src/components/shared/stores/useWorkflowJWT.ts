import { setContext } from '@apollo/client/link/context';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { isDev } from '~lib/dev';
import { getDefaultDevConfig } from '~shared/dev/DevSettings';

interface WorkflowJWTStore {
	jwt: string;
	setJWT: (newJWT: string) => void;
}

const useWorkflowJWT = create<WorkflowJWTStore>()(
	immer((set) => ({
		jwt: isDev && getDefaultDevConfig().useMocks ? 'Fake JWT at startup' : '',
		setJWT: (newJWT) => {
			set((state) => {
				state.jwt = newJWT;
			});
		},
	}))
);

export default useWorkflowJWT;

export const workflowJWTMiddleware = setContext((request, previousContext) => ({
	...previousContext,
	workflowJWT: useWorkflowJWT.getState().jwt,
}));
