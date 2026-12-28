import {
	NodeApiError,
	NodeConnectionTypes,
	type IExecuteSingleFunctions,
	type IN8nHttpFullResponse,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type JsonObject,
} from 'n8n-workflow';
import { airbnbDescription } from './resources/airbnb';
import { bookingDescription } from './resources/booking';
import { googleReviewsDescription } from './resources/googleReviews';
import { metaSearchDescription } from './resources/metaSearch';
import { tripadvisorDescription } from './resources/tripadvisor';

// StayAPI errors are RFC 7807 problem details. n8n's default HTTP error drops
// their detail, which users and AI agents need to fix the request.
async function throwOnErrorStatus(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	if (response.statusCode < 400) return items;
	const body = (response.body ?? {}) as {
		title?: string;
		detail?: string;
		error?: { message?: string };
		correlation_id?: string;
	};
	const detail = body.error?.message ?? body.detail;
	throw new NodeApiError(this.getNode(), response.body as JsonObject, {
		message: body.title ?? `Request failed with status code ${response.statusCode}`,
		description: [detail, body.correlation_id && `Correlation ID: ${body.correlation_id}`]
			.filter(Boolean)
			.join(' '),
		httpCode: String(response.statusCode),
	});
}

const checkErrors = { output: { postReceive: [throwOnErrorStatus] } };

export class Stayapi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'StayAPI',
		name: 'stayapi',
		icon: { light: 'file:stayapi.svg', dark: 'file:stayapi.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Get hotel and vacation-rental search results, prices, details and reviews from Booking.com, TripAdvisor, Google, Airbnb and more',
		defaults: {
			name: 'StayAPI',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'stayapiApi', required: true }],
		requestDefaults: {
			baseURL: 'https://api.stayapi.com',
			headers: {
				Accept: 'application/json',
			},
			ignoreHttpStatusErrors: true,
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Airbnb', value: 'airbnb', routing: checkErrors },
					{ name: 'Booking.com', value: 'booking', routing: checkErrors },
					{ name: 'Google Review', value: 'googleReviews', routing: checkErrors },
					{ name: 'Meta Search', value: 'metaSearch', routing: checkErrors },
					{ name: 'TripAdvisor', value: 'tripadvisor', routing: checkErrors },
				],
				default: 'booking',
			},
			...airbnbDescription,
			...bookingDescription,
			...googleReviewsDescription,
			...metaSearchDescription,
			...tripadvisorDescription,
		],
	};
}
