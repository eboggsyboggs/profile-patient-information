import { DocumentNode } from 'graphql';
// eslint-disable-next-line import/no-extraneous-dependencies
import { graphql, GraphQLHandler, HttpResponse } from 'msw';
import { getOperationName } from '~lib/graphql';

// MOCKS
import { GET_PATIENT_MOCK, PUT_PATIENT_MOCK } from '~mocks/patient';
import GET_ROLLOUT_TOGGLES_MOCK from '~mocks/rolloutToggles';
import { GET_VALUE_SETS_MOCK } from '~mocks/valueSets';

// Queries/Mutations
import PUT_PATIENT from '~mutations/patient';
import GET_PATIENT from '~queries/patient';
import GET_ROLLOUT_TOGGLES from '~queries/rolloutToggles';
import { GET_VALUE_SETS } from '~queries/valueSets';

import DataSets from './dataset';
import { withGQLPersonaMiddleware } from './middleware';
import {
	HandlerConfig,
	RequestHandler,
	RequestHandlerSetupParams,
} from './types';

const queries: HandlerConfig[] = [
	{ mockData: GET_PATIENT_MOCK.result, operationDocument: GET_PATIENT },
	{
		mockData: GET_ROLLOUT_TOGGLES_MOCK.result,
		operationDocument: GET_ROLLOUT_TOGGLES,
	},
	{ mockData: GET_VALUE_SETS_MOCK.result, operationDocument: GET_VALUE_SETS }, // Multiple queries in this operation
];

const mutations: HandlerConfig[] = [
	// PUT
	{ mockData: PUT_PATIENT_MOCK.result, operationDocument: PUT_PATIENT },
];

/**
 * When custom logic isn't necessary, returns one-size-fits-most graphQL request handler.
 * @param handlerConfig
 * @param operationType - query | mutation
 * @param includePersonaMiddleware - whether to override standard response with custom, persona-specific data
 * @returns GraphQLHandler
 */
export const generateGqlRequestHandler = (
	handlerConfig: HandlerConfig,
	operationType: 'query' | 'mutation',
	includePersonaMiddleware: boolean
): GraphQLHandler => {
	const callback = () => {
		return HttpResponse.json({
			data: handlerConfig.mockData?.data,
			errors: handlerConfig.mockData?.errors,
		});
	};

	const responseHandler = includePersonaMiddleware
		? withGQLPersonaMiddleware(handlerConfig, callback)
		: callback;
	return graphql[operationType](
		getOperationName(handlerConfig.operationDocument as DocumentNode),
		responseHandler
	);
};

/**
 * Maps handlerConfigs to response handlers, generating a boilerplate response handler if none is present in a given config.
 *
 * @param ResponseHandlersConfig - array of handlerConfigs, and shared properties which will
 * be used for generating a boilerplate gql response handler if no custom handler is present
 * in their config.
 * @returns ResponseHandler[]
 */
export const assignRequestHandlers = ({
	handlerConfigs = [],
	operationType,
	includePersonaMiddleware,
}: RequestHandlerSetupParams): RequestHandler[] => {
	return handlerConfigs.map((config) => {
		if (config.handler) return config.handler;
		return generateGqlRequestHandler(
			config,
			operationType,
			includePersonaMiddleware
		);
	});
};

/**
 * Includes all response handlers used within SCI that are expected to be loaded by msw.
 */
const handlers = [
	...assignRequestHandlers({
		handlerConfigs: queries,
		includePersonaMiddleware: true,
		operationType: 'query',
	}),
	...assignRequestHandlers({
		handlerConfigs: mutations,
		includePersonaMiddleware: true,
		operationType: 'mutation',
	}),
];

const mapHandlerConfig = (config: HandlerConfig) => {
	if (!config.operationDocument && !config.operationName) {
		throw new Error(
			'At least one is required of operationDocument or operationName'
		);
	}
	const operationName = config.operationDocument
		? getOperationName(config.operationDocument)
		: (config.operationName as string);
	const foundDataSets = DataSets[operationName as string];
	let availableDataSets = [];
	if (foundDataSets) {
		availableDataSets = ['default', ...Object.keys(foundDataSets)];
	} else {
		availableDataSets = ['default'];
	}
	return {
		dataset: availableDataSets,
		operation: operationName,
	};
};

export const operations = [
	...queries.map(mapHandlerConfig),
	...mutations.map(mapHandlerConfig),
];

export default handlers;
