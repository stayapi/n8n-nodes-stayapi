import type { INodeProperties } from 'n8n-workflow';
import {
	adultsOption,
	checkInOption,
	checkOutOption,
	childrenOption,
	currencyOption,
	infantsOption,
	petsOption,
} from './shared';

const forOperation = (operation: string) => ({
	show: { resource: ['airbnb'], operation: [operation] },
});

// Airbnb IDs can exceed JavaScript's safe integer range, so they stay strings.
const listingIdField = (operation: string): INodeProperties => ({
	displayName: 'Listing ID',
	name: 'listingId',
	type: 'string',
	required: true,
	default: '',
	placeholder: '22120898',
	description: 'Airbnb listing ID: the number after /rooms/ in a listing URL',
	displayOptions: forOperation(operation),
});

const adultsOneOption: INodeProperties = { ...adultsOption, default: 1 };

export const airbnbDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['airbnb'] } },
		options: [
			{
				name: 'Get Listing Details',
				value: 'getDetails',
				action: 'Get listing details',
				description: 'Get the details of a listing for a stay',
				routing: {
					request: {
						method: 'GET',
						url: '=/v1/airbnb/listing/{{ encodeURIComponent($parameter.listingId) }}/details',
					},
				},
			},
			{
				name: 'Get Listing Reviews',
				value: 'getReviews',
				action: 'Get listing reviews',
				description: 'Get one page of guest reviews of a listing',
				routing: {
					request: {
						method: 'GET',
						url: '=/v1/airbnb/listing/reviews/{{ encodeURIComponent($parameter.listingId) }}',
					},
				},
			},
			{
				name: 'Search Listings',
				value: 'search',
				action: 'Search listings',
				description: 'Search listings in a city, neighborhood or postal code',
				routing: { request: { method: 'GET', url: '/v1/airbnb/search' } },
			},
		],
		default: 'search',
	},

	// Search Listings
	{
		displayName: 'Location',
		name: 'location',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Lisbon',
		description: 'City, neighborhood or postal code (not a property name)',
		displayOptions: forOperation('search'),
		routing: { send: { type: 'query', property: 'location' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('search'),
		options: [
			adultsOneOption,
			checkInOption,
			checkOutOption,
			childrenOption,
			currencyOption,
			infantsOption,
			{
				displayName: 'Page',
				name: 'page',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 15 },
				default: 1,
				description: 'Results page (1–15), 18 listings per page',
				routing: { send: { type: 'query', property: 'page' } },
			},
			petsOption,
		],
	},

	// Get Listing Details
	listingIdField('getDetails'),
	{
		displayName: 'Check-In Date',
		name: 'checkIn',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Check-in date in YYYY-MM-DD format',
		displayOptions: forOperation('getDetails'),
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
		displayOptions: forOperation('getDetails'),
		routing: { send: { type: 'query', property: 'check_out' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('getDetails'),
		options: [adultsOneOption, childrenOption, currencyOption, infantsOption, petsOption],
	},

	// Get Listing Reviews
	listingIdField('getReviews'),
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('getReviews'),
		options: [
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 50 },
				default: 50,
				description: 'Max number of results to return',
				routing: { send: { type: 'query', property: 'limit' } },
			},
			{
				displayName: 'Offset',
				name: 'offset',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Number of reviews to skip, for paging',
				routing: { send: { type: 'query', property: 'offset' } },
			},
			{
				displayName: 'Sort By',
				name: 'sortBy',
				type: 'options',
				options: [
					{ name: 'Best Quality', value: 'BEST_QUALITY' },
					{ name: 'Most Recent', value: 'MOST_RECENT' },
				],
				default: 'BEST_QUALITY',
				description: 'Review order',
				routing: { send: { type: 'query', property: 'sort_by' } },
			},
		],
	},
];
