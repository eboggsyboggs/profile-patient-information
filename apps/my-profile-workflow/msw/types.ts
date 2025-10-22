import { DocumentNode } from 'graphql';
// eslint-disable-next-line import/no-extraneous-dependencies
import { GraphQLHandler, HttpHandler } from 'msw';

export type RequestHandler = GraphQLHandler | HttpHandler;

export interface HandlerConfig {
	mockData?: any;
	operationDocument?: DocumentNode;
	handler?: RequestHandler;
	operationName?: string;
}

export interface RequestHandlerSetupParams {
	handlerConfigs: HandlerConfig[];
	includePersonaMiddleware: boolean;
	operationType: 'query' | 'mutation';
}
