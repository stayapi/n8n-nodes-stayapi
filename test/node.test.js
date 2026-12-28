// Checks the built node (run `npm test`, which builds first). The contract test
// compares every operation with the public OpenAPI spec and skips when offline.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Stayapi } = require('../dist/nodes/Stayapi/Stayapi.node.js');
const { StayapiApi } = require('../dist/credentials/StayapiApi.credentials.js');

const { properties, usableAsTool } = new Stayapi().description;

// Every operation with the fields shown for it (collection options flattened).
function operations() {
	return properties
		.filter((p) => p.name === 'operation')
		.flatMap((op) => {
			const resource = op.displayOptions.show.resource[0];
			return op.options.map((o) => {
				const visible = properties.filter((p) => {
					const show = p.displayOptions?.show;
					return show?.resource?.includes(resource) && show.operation?.includes(o.value);
				});
				return {
					...o,
					resource,
					fields: visible.flatMap((p) => (p.type === 'collection' ? p.options : [p])),
					required: visible.filter((p) => p.required),
				};
			});
		});
}

const sent = (fields) => fields.filter((f) => f.routing?.send).map((f) => f.routing.send.property);

test('credential sends x-api-key and tests it on the free Account Usage endpoint', () => {
	const credential = new StayapiApi();
	assert.equal(credential.authenticate.properties.headers['x-api-key'], '={{$credentials.apiKey}}');
	const { baseURL, url } = credential.test.request;
	assert.equal(baseURL + url, 'https://api.stayapi.com/v1/account/usage');
});

test('package links name the public mirror it is published from', () => {
	// npm provenance fails when repository.url isn't the repo the publish workflow runs in.
	const pkg = require('../package.json');
	const codex = require('../nodes/Stayapi/Stayapi.node.json');
	const mirror = 'https://github.com/stayapi/n8n-nodes-stayapi';
	assert.equal(pkg.repository.url, `git+${mirror}.git`);
	assert.equal(pkg.homepage, `${mirror}#readme`);
	assert.equal(codex.resources.primaryDocumentation[0].url, `${mirror}#readme`);
});

test('12-15 GET operations over the five resources, usable as AI Agent tools', () => {
	assert.equal(usableAsTool, true);
	const ops = operations();
	assert.deepEqual([...new Set(ops.map((o) => o.resource))].sort(), [
		'airbnb',
		'booking',
		'googleReviews',
		'metaSearch',
		'tripadvisor',
	]);
	assert.ok(ops.length >= 12 && ops.length <= 15, `${ops.length} operations`);
	for (const o of ops) {
		assert.equal(o.routing.request.method, 'GET', o.value);
		assert.ok(o.action && o.description, `${o.resource}.${o.value} needs action and description`);
	}
});

test('every operation matches the public OpenAPI spec', async (t) => {
	let spec;
	try {
		const response = await fetch('https://api.stayapi.com/openapi.json', {
			signal: AbortSignal.timeout(20000),
		});
		spec = await response.json();
	} catch (error) {
		t.skip(`spec unreachable: ${error.message}`);
		return;
	}
	const resolve = (schema) =>
		schema?.$ref ? spec.components.schemas[schema.$ref.split('/').pop()] : schema;

	for (const o of operations()) {
		const label = `${o.resource}.${o.value}`;
		const url = o.routing.request.url.replace(/^=/, '');
		// '/v1/x/{{ expr }}/y' must match the spec path '/v1/x/{param}/y'.
		const pattern = new RegExp(
			'^' +
				url
					.split(/\{\{[^}]*\}\}/)
					.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
					.join('\\{[^}]+\\}') +
				'$',
		);
		const path = Object.keys(spec.paths).find((p) => pattern.test(p));
		assert.ok(path && spec.paths[path].get, `${label}: no GET ${url} in the spec`);

		for (const [, name] of url.matchAll(/\$parameter\.(\w+)/g)) {
			assert.ok(
				o.required.some((f) => f.name === name),
				`${label}: path field ${name} not required`,
			);
		}

		const query = spec.paths[path].get.parameters.filter((p) => p.in === 'query');
		const names = new Set(query.map((p) => p.name));
		for (const name of sent(o.fields)) {
			assert.ok(names.has(name), `${label}: ${path} has no query parameter ${name}`);
		}
		const requiredSent = sent(o.required);
		for (const p of query.filter((q) => q.required)) {
			assert.ok(
				requiredSent.includes(p.name),
				`${label}: required ${p.name} is not a required field`,
			);
		}
		for (const f of o.fields.filter((field) => field.type === 'options' && field.routing?.send)) {
			const allowed = resolve(query.find((p) => p.name === f.routing.send.property).schema).enum;
			for (const option of allowed ? f.options : []) {
				assert.ok(allowed.includes(option.value), `${label}: ${option.value} not in ${allowed}`);
			}
		}
	}
});

test('API errors fail the node with the problem title and detail', async () => {
	const resource = properties.find((p) => p.name === 'resource');
	const hooks = resource.options.map((o) => o.routing?.output?.postReceive?.[0]);
	assert.ok(
		hooks.every((hook) => typeof hook === 'function'),
		'every resource checks errors',
	);
	const self = {
		getNode: () => ({
			name: 'StayAPI',
			type: 'n8n-nodes-stayapi.stayapi',
			typeVersion: 1,
			parameters: {},
		}),
	};
	const items = [{ json: { ok: true } }];
	assert.equal(await hooks[0].call(self, items, { statusCode: 200, headers: {}, body: {} }), items);
	const body = {
		title: 'Invalid Dates',
		detail: "Parameter 'check_in' must be today or a future date.",
		correlation_id: 'c-1',
	};
	await assert.rejects(
		hooks[0].call(self, items, { statusCode: 400, headers: {}, body }),
		(error) => {
			assert.equal(error.message, 'Invalid Dates');
			assert.equal(error.description, `${body.detail} Correlation ID: c-1`);
			assert.equal(error.httpCode, '400');
			return true;
		},
	);
});
