import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class StayapiApi implements ICredentialType {
	name = 'stayapiApi';

	displayName = 'StayAPI API';

	icon = {
		light: 'file:../nodes/Stayapi/stayapi.svg',
		dark: 'file:../nodes/Stayapi/stayapi.dark.svg',
	} as const;

	documentationUrl = 'https://stayapi.com/docs/authentication';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Your StayAPI key, shown on your dashboard at https://stayapi.com/user',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	// Account Usage is free: testing the credential never spends a credit.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.stayapi.com',
			url: '/v1/account/usage',
		},
	};
}
