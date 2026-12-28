import type { INodeProperties } from 'n8n-workflow';
import { adultsOption, currencyOption, roomsOption } from './shared';

const forOperation = (operation: string) => ({
	show: { resource: ['tripadvisor'], operation: [operation] },
});

const locationIdField = (operation: string): INodeProperties => ({
	displayName: 'Location ID',
	name: 'locationId',
	type: 'string',
	required: true,
	default: '',
	placeholder: '305165',
	description:
		'Numeric TripAdvisor hotel ID: the number after "-d" in a TripAdvisor hotel URL (Meta Search returns these URLs)',
	displayOptions: forOperation(operation),
});

export const tripadvisorDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['tripadvisor'] } },
		options: [
			{
				name: 'Get Hotel Details',
				value: 'getDetails',
				action: 'Get hotel details',
				description: 'Get name, address, rating and other details of a hotel',
				routing: {
					request: {
						method: 'GET',
						url: '=/v1/tripadvisor/hotel/details/{{ encodeURIComponent($parameter.locationId) }}',
					},
				},
			},
			{
				name: 'Get Hotel Prices',
				value: 'getPrices',
				action: 'Get hotel prices',
				description: 'Get live prices from booking sites for a hotel and stay',
				routing: {
					request: {
						method: 'GET',
						url: '=/v1/tripadvisor/hotel/prices/{{ encodeURIComponent($parameter.locationId) }}',
					},
				},
			},
			{
				name: 'Get Hotel Reviews',
				value: 'getReviews',
				action: 'Get hotel reviews',
				description: 'Get one page of traveler reviews of a hotel',
				routing: {
					request: {
						method: 'GET',
						url: '=/v1/tripadvisor/hotel/reviews/{{ encodeURIComponent($parameter.locationId) }}',
					},
				},
			},
		],
		default: 'getReviews',
	},

	locationIdField('getDetails'),

	// Get Hotel Prices
	locationIdField('getPrices'),
	{
		displayName: 'Check-In Date',
		name: 'checkIn',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Check-in date in YYYY-MM-DD format, not in the past',
		displayOptions: forOperation('getPrices'),
		routing: { send: { type: 'query', property: 'check_in' } },
	},
	{
		displayName: 'Check-Out Date',
		name: 'checkOut',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Check-out date in YYYY-MM-DD format, after the check-in date',
		displayOptions: forOperation('getPrices'),
		routing: { send: { type: 'query', property: 'check_out' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('getPrices'),
		options: [adultsOption, currencyOption, roomsOption],
	},

	// Get Hotel Reviews
	locationIdField('getReviews'),
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('getReviews'),
		options: [
			{
				displayName: 'Language',
				name: 'language',
				type: 'string',
				default: 'all',
				placeholder: 'en',
				description: "TripAdvisor language code such as en, or 'all' for every language",
				routing: { send: { type: 'query', property: 'language' } },
			},
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				description: 'Page number, starting at 1',
				routing: { send: { type: 'query', property: 'page' } },
			},
			{
				displayName: 'Per Page',
				name: 'perPage',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 20 },
				default: 10,
				description: 'Reviews per page (1–20)',
				routing: { send: { type: 'query', property: 'per_page' } },
			},
		],
	},
];
