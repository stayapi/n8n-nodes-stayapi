import type { INodeProperties } from 'n8n-workflow';

const forOperation = (operation: string) => ({
	show: { resource: ['googleReviews'], operation: [operation] },
});

const sortOption: INodeProperties = {
	displayName: 'Sort By',
	name: 'sortBy',
	type: 'options',
	options: [
		{ name: 'Highest Rating', value: 'highest_rating' },
		{ name: 'Lowest Rating', value: 'lowest_rating' },
		{ name: 'Most Relevant', value: 'most_relevant' },
		{ name: 'Newest', value: 'newest' },
	],
	default: 'most_relevant',
	description: 'Review order',
	routing: { send: { type: 'query', property: 'sort_by' } },
};

const languageOption: INodeProperties = {
	displayName: 'Language',
	name: 'language',
	type: 'string',
	default: 'en',
	description: 'Language code for the reviews, for example en or de',
	routing: { send: { type: 'query', property: 'hl' } },
};

export const googleReviewsDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['googleReviews'] } },
		options: [
			{
				name: 'Get Reviews',
				value: 'getReviews',
				action: 'Get reviews of a place',
				description: 'Get a page of Google Maps reviews of a place by its data ID',
				routing: { request: { method: 'GET', url: '/v1/google_reviews/reviews' } },
			},
			{
				name: 'Search and Get Reviews',
				value: 'searchAndReview',
				action: 'Search a place and get its reviews',
				description:
					'Find a place by name and get its rating, review count and first page of Google Maps reviews',
				routing: { request: { method: 'GET', url: '/v1/google_reviews/search-and-review' } },
			},
		],
		default: 'searchAndReview',
	},

	// Search and Get Reviews
	{
		displayName: 'Query',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Bellagio Las Vegas',
		description: 'Place name, ideally with its city',
		displayOptions: forOperation('searchAndReview'),
		routing: { send: { type: 'query', property: 'query' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('searchAndReview'),
		options: [
			languageOption,
			{
				displayName: 'Location',
				name: 'location',
				type: 'string',
				default: '',
				placeholder: '36.1126,-115.1767',
				description: "Optional 'lat,lng' that biases the name search to that area",
				routing: { send: { type: 'query', property: 'location' } },
			},
			sortOption,
		],
	},

	// Get Reviews
	{
		displayName: 'Data ID',
		name: 'dataId',
		type: 'string',
		required: true,
		default: '',
		placeholder: '0x80c8c430cb5147bd:0x82f2c7c5d9d10d84',
		description: 'Google Maps data ID of the place, as returned by Search and Get Reviews',
		displayOptions: forOperation('getReviews'),
		routing: { send: { type: 'query', property: 'data_id' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('getReviews'),
		options: [
			languageOption,
			{
				displayName: 'Next Page',
				name: 'nextPage',
				type: 'string',
				default: '',
				description: 'The next_page_token value of the previous page, to get the page after it',
				routing: { send: { type: 'query', property: 'next_page_token' } },
			},
			sortOption,
		],
	},
];
