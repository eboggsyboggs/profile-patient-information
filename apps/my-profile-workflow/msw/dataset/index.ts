import { GetPatient } from './GetPatient';

export interface MockGraphQLResult<T> {
	data: T;
}

export interface MockGraphQLError<T, K extends keyof T = keyof T> {
	data: {
		[P in K]: null;
	};
	errors: [
		{
			path: [string];
			data: null;
			errorType: string;
			errorInfo: string;
			message: string;
		},
	];
}

export interface MockGraphQLDataSet<T> {
	[key: string]: MockGraphQLResult<T> | MockGraphQLError<T>;
}

export default {
	['GetPatient']: GetPatient,
} as {
	[key: string]: MockGraphQLDataSet<any>;
};
