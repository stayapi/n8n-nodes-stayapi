import type { INodeProperties } from 'n8n-workflow';

const forOperation = (operation: string) => ({
	show: { resource: ['metaSearch'], operation: [operation] },
});

export const metaSearchDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['metaSearch'] } },
		options: [
			{
				name: 'Find Hotel Links',
				value: 'searchLinks',
				action: 'Find hotel links',
				description:
					"Find a hotel's pages on Booking.com, Agoda, Expedia, TripAdvisor, chain sites and its official website",
				routing: { request: { method: 'GET', url: '/v1/meta/search' } },
			},
			{
				name: 'Match Hotel',
				value: 'match',
				action: 'Match a hotel on one platform',
				description: 'Match a hotel name to its page on one booking platform',
				routing: { request: { method: 'GET', url: '/v1/meta/match' } },
			},
		],
		default: 'searchLinks',
	},

	// Find Hotel Links
	{
		displayName: 'Hotel Name',
		name: 'hotelName',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Hotel Arts Barcelona',
		description: 'Name of the hotel',
		displayOptions: forOperation('searchLinks'),
		routing: { send: { type: 'query', property: 'hotel_name' } },
	},
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forOperation('searchLinks'),
		options: [
			{
				displayName: 'Location',
				name: 'location',
				type: 'string',
				default: '',
				placeholder: 'Barcelona, Spain',
				description: 'City or country that narrows the search',
				routing: { send: { type: 'query', property: 'location' } },
			},
		],
	},

	// Match Hotel
	{
		displayName: 'Hotel Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Banyan Tree Phuket',
		description: 'Hotel name as it appears in your data, ideally with its city',
		displayOptions: forOperation('match'),
		routing: { send: { type: 'query', property: 'name' } },
	},
	{
		displayName: 'Platform',
		name: 'platform',
		type: 'options',
		required: true,
		options: [
			{ name: 'Agoda', value: 'agoda' },
			{ name: 'Booking.com', value: 'booking' },
			{ name: 'Expedia', value: 'expedia' },
			{ name: 'Kayak', value: 'kayak' },
			{ name: 'Priceline', value: 'priceline' },
			{ name: 'Trip.com', value: 'tripcom' },
			{ name: 'TripAdvisor', value: 'tripadvisor' },
		],
		default: 'booking',
		description: 'Platform to find the hotel on',
		displayOptions: forOperation('match'),
		routing: { send: { type: 'query', property: 'platform' } },
	},
];
