import { DocumentNode } from 'graphql';
import { delay, HttpResponse, StrictResponse } from 'msw';
import { getOperationName } from '~lib/graphql';
import DataSets, { MockGraphQLResult } from './dataset';
import { HandlerConfig } from './types';

type CustomData = {
	operation: string;
	dataset: string;
	error?: string;
	message?: string;
};

const parseCustomData = (
	headers: { get: (name: string) => string | null },
	operation: string
) => {
	const pxUseCase = headers.get('pxusecase') || '[]'; // the header is a stringified array of object. In case header is no there assume an empty array
	return (JSON.parse(pxUseCase) as Array<CustomData>).find(
		(op) => op.operation === operation
	);
};

const parseNetworkDelay = (headers: Headers) => {
	const networkDelay = parseInt(headers.get('networkdelay') ?? '');
	if (Number.isNaN(networkDelay)) {
		return undefined;
	}
	return networkDelay;
};

const getDataSet = (operation: string, customData: CustomData | undefined) => {
	let dataset: MockGraphQLResult<any> | null = null;
	if (customData) {
		const datasetsForOperation = DataSets[operation];
		if (datasetsForOperation) {
			dataset = datasetsForOperation[customData.dataset];
		}
	}
	return dataset;
};

// types found here: https://mswjs.io/docs/api/graphql#resolver-argument
type GQLResponseResolver = {
	query: any;
	variables: any;
	operationName: string;
	request: Request;
	cookies: any;
};

type PersonaResponseInput = {
	operation: string;
	customData?: CustomData;
	standardResponse: () => StrictResponse<any>;
};

const insertPersonaResponse = ({
	operation,
	customData,
	standardResponse,
}: PersonaResponseInput): StrictResponse<any> => {
	// if this is a graphQL request add an errors array
	if (customData?.error) {
		return HttpResponse.json(
			{
				errors: [
					{
						message:
							customData.message || `MSW Error for Operation ${operation}`,
					},
				],
			},
			{ status: parseInt(customData.error) }
		);
	}
	const personaDataset = getDataSet(operation, customData);
	if (personaDataset) {
		return HttpResponse.json(personaDataset);
	} else {
		return standardResponse();
	}
};

/**
 * Middleware for intercepting graphql requests and returning Persona data given a PXUseCase header
 */
export const withGQLPersonaMiddleware = (
	query: HandlerConfig,
	standardResponseCallback: (info: GQLResponseResolver) => any
) => {
	return (info: GQLResponseResolver) => {
		const operation = getOperationName(query.operationDocument as DocumentNode);
		const customData = parseCustomData(info.request.headers, operation);
		const networkDelay = parseNetworkDelay(info.request.headers);

		let response = Promise.resolve();
		if (networkDelay) {
			response = delay(networkDelay);
		}
		return response.then(() =>
			insertPersonaResponse({
				customData,
				operation,
				standardResponse: () => standardResponseCallback(info),
			})
		);
	};
};
