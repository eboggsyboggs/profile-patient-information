import {
	ApolloClient,
	ApolloLink,
	ApolloProvider,
	HttpLink,
	InMemoryCache,
	NextLink,
	Operation,
} from '@apollo/client';
import React, { useEffect } from 'react';
import { isDev } from '~lib/dev';
import { workflowJWTMiddleware } from '~shared/stores/useWorkflowJWT';
import { formatHeader } from './api';

import { useDevSettings } from '~shared/dev/DevSettings';

// Augmenting GraphQLError so we can check errorType below without linting errors
declare module 'graphql' {
	interface GraphQLError {
		errorType?: string;
	}
}

const authLink = (): ApolloLink => {
	return new ApolloLink((operation, forward) => {
		const context = operation.getContext();
		const previousHeaders = context.headers || {};

		// Intended for intentional unauthenticated use such as postValidateTFALink
		if (context.unauthenticated) return forward(operation);

		const accessToken = context.bearerToken || context.workflowJWT;
		if (accessToken) {
			operation.setContext({
				headers: { ...formatHeader(accessToken), ...previousHeaders },
			});
			return forward(operation);
		}
		return null;
	});
};

const removeTypeNameLink = () =>
	new ApolloLink((operation, forward) => {
		if (operation.variables) {
			operation.variables = JSON.parse(
				JSON.stringify(operation.variables),
				(key, value) => (key === '__typename' ? undefined : value)
			);
		}
		return forward(operation);
	});

class PxUseCaseLink extends ApolloLink {
	private networkDelay: number;

	private personaDataString: string;

	constructor() {
		super();
		this.networkDelay = 0;
		this.personaDataString = '';
	}

	setNetWorkDelay(ms: number) {
		this.networkDelay = ms;
	}

	setPersonaDataString(dataString: string) {
		this.personaDataString = dataString;
	}

	request(operation: Operation, forward: NextLink) {
		const operationHeaders: any = {
			NetworkDelay: this.networkDelay,
		};

		if (this.personaDataString)
			operationHeaders.PXUseCase = this.personaDataString;

		operation.setContext({
			headers: operationHeaders,
		});
		return forward(operation);
	}
}

const pxUseCaseLink = new PxUseCaseLink();

const links = [
	pxUseCaseLink,
	workflowJWTMiddleware,
	authLink(),
	removeTypeNameLink(),
	new HttpLink({ uri: process.env.GRAPHQL_URL as string }),
];

const apolloClient = new ApolloClient({
	cache: new InMemoryCache(),
	defaultOptions: {
		mutate: {
			errorPolicy: 'all',
		},
		query: {
			errorPolicy: 'all',
			fetchPolicy: 'no-cache',
		},
	},
	link: ApolloLink.from(links),
});

const ApolloWrapper: React.FC<React.PropsWithChildren<unknown>> = ({
	children,
}) => {
	const [{ useMocks, devOnlyPersona, networkDelay }] = useDevSettings();

	useEffect(() => {
		if (useMocks && devOnlyPersona && isDev) {
			pxUseCaseLink.setNetWorkDelay(networkDelay ?? 0);
			pxUseCaseLink.setPersonaDataString(devOnlyPersona.toJSON());
			apolloClient.resetStore();
		}
	}, [useMocks, devOnlyPersona, networkDelay]);

	return <ApolloProvider client={apolloClient}>{children}</ApolloProvider>;
};

export default ApolloWrapper;
