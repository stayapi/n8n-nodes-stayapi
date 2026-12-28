import type { INodeProperties } from 'n8n-workflow';

// Option items reused inside several operations' "Options" collections. Each
// sends one query parameter, only when the user adds it.

export const adultsOption: INodeProperties = {
	displayName: 'Adults',
	name: 'adults',
	type: 'number',
	typeOptions: { minValue: 1 },
	default: 2,
	description: 'Number of adult guests',
	routing: { send: { type: 'query', property: 'adults' } },
};

export const childrenOption: INodeProperties = {
	displayName: 'Children',
	name: 'children',
	type: 'number',
	typeOptions: { minValue: 0 },
	default: 0,
	description: 'Number of children',
	routing: { send: { type: 'query', property: 'children' } },
};

export const childrenAgesOption: INodeProperties = {
	displayName: 'Children Ages',
	name: 'childrenAges',
	type: 'string',
	default: '',
	placeholder: '5,8',
	description: 'Comma-separated child ages (0–17), one per child',
	routing: { send: { type: 'query', property: 'children_ages' } },
};

export const roomsOption: INodeProperties = {
	displayName: 'Rooms',
	name: 'rooms',
	type: 'number',
	typeOptions: { minValue: 1 },
	default: 1,
	description: 'Number of rooms',
	routing: { send: { type: 'query', property: 'rooms' } },
};

export const currencyOption: INodeProperties = {
	displayName: 'Currency',
	name: 'currency',
	type: 'string',
	default: 'USD',
	placeholder: 'EUR',
	description: 'Three-letter currency code for prices',
	routing: { send: { type: 'query', property: 'currency' } },
};

export const marketOption: INodeProperties = {
	displayName: 'Market',
	name: 'market',
	type: 'string',
	default: '',
	placeholder: 'GB',
	description:
		'Two-letter country code of the point of sale. Sets the default language and currency.',
	routing: { send: { type: 'query', property: 'market' } },
};

export const checkInOption: INodeProperties = {
	displayName: 'Check-In Date',
	name: 'checkIn',
	type: 'string',
	default: '',
	placeholder: 'YYYY-MM-DD',
	description: 'Check-in date in YYYY-MM-DD format',
	routing: { send: { type: 'query', property: 'check_in' } },
};

export const checkOutOption: INodeProperties = {
	displayName: 'Check-Out Date',
	name: 'checkOut',
	type: 'string',
	default: '',
	placeholder: 'YYYY-MM-DD',
	description: 'Check-out date in YYYY-MM-DD format, after the check-in date',
	routing: { send: { type: 'query', property: 'check_out' } },
};

export const infantsOption: INodeProperties = {
	displayName: 'Infants',
	name: 'infants',
	type: 'number',
	typeOptions: { minValue: 0 },
	default: 0,
	description: 'Number of infants (under 2)',
	routing: { send: { type: 'query', property: 'infants' } },
};

export const petsOption: INodeProperties = {
	displayName: 'Pets',
	name: 'pets',
	type: 'number',
	typeOptions: { minValue: 0 },
	default: 0,
	description: 'Number of pets',
	routing: { send: { type: 'query', property: 'pets' } },
};
