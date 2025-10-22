import { useContext } from 'react';

const ContextMissingAlertWrapper = (
	context: React.Context<any>,
	hookName: string,
	providerName: string
) => {
	const state = useContext(context);
	if (!state)
		throw new Error(`${hookName} must be used within a ${providerName}`);
	return state;
};

export default ContextMissingAlertWrapper;
