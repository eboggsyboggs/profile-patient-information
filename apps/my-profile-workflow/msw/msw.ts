// eslint-disable-next-line import/no-extraneous-dependencies
import { setupWorker, SetupWorker } from 'msw/browser';
import handlers from './handlers';

export let mockServiceWorker: SetupWorker | null = null;

export const startMsw = async () => {
	if (!mockServiceWorker) {
		mockServiceWorker = setupWorker(...handlers);
		if (mockServiceWorker)
			return mockServiceWorker.start({
				onUnhandledRequest: 'bypass',
				// serviceWorker: { url: '/src/mockServiceWorker.js' },
			});
	}
	return Promise.resolve();
};

export default startMsw;
