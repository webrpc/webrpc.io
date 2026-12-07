---
title: JSON schema format
description: Write the same schema as JSON when you build tools that target webrpc. webrpc-gen reads it like RIDL.
---

## When to use JSON

Use the JSON format when a tool writes your schema. Write RIDL by hand. `webrpc-gen` reads both formats.

## A small schema

```json title="example.webrpc.json"
{
	"webrpc": "v1",
	"name": "example",
	"version": "v0.0.1",
	"basepath": "/v1",
	"types": [
		{
			"name": "Kind",
			"kind": "enum",
			"type": "uint32",
			"fields": [
				{ "name": "USER", "value": "0" },
				{ "name": "ADMIN", "value": "1" }
			]
		},
		{
			"name": "User",
			"kind": "struct",
			"fields": [
				{
					"name": "ID",
					"type": "uint64",
					"optional": false,
					"meta": [{ "json": "id" }, { "go.tag.db": "id" }]
				},
				{
					"name": "createdAt",
					"type": "timestamp",
					"optional": true,
					"meta": [{ "json": "created_at" }]
				}
			]
		}
	],
	"services": [
		{
			"name": "Example",
			"methods": [
				{
					"name": "Ping",
					"inputs": [],
					"outputs": []
				}
			]
		}
	]
}
```

## Top-level keys

- `webrpc`, `name`, `version` and `basepath` match the RIDL header.
- `pathcase` is optional and takes the same values as the RIDL header: `"literal"`, `"camelCase"` or `"PascalCase"`. Leave it out for `literal`. See [Path casing](/docs/schema/ridl-overview#path-casing).
- `types` holds structs, enums and aliases.
- `errors` holds the errors. Each has `code`, `name`, `message` and `httpStatus`.
- `services` holds the services.

## Types

Each type has a `kind` of `struct`, `enum` or `alias`.

- A struct has `fields`. Each field has `name`, `type`, `optional` and an optional `meta` list.
- An enum has `type` and `fields`. Each field has `name` and `value`.
- An alias has `type`.

Each `meta` entry is an object with one key. For example, `{ "json": "id" }` matches `+ json = id` in RIDL.

## Methods

Each method has `name`, `inputs` and `outputs`. Optional keys follow.

- `errors` lists the error names the method can return.
- `annotations` maps each annotation name to `{ "annotationType": "...", "value": "..." }`. A flag has an empty `value`.
- `streamInput` and `streamOutput` are `true` for a stream.
- `routes` lists REST routes. Each route has `verb`, `path` and `success`.

```json title="method.json"
{
	"name": "GetAccountBalance",
	"annotations": {},
	"inputs": [{ "name": "name", "type": "string", "optional": false }],
	"outputs": [{ "name": "balance", "type": "uint64", "optional": false }],
	"errors": ["UserNotFoundError", "UnauthorizedError"]
}
```

## Next steps

- Compare each part with its RIDL form in [RIDL overview](/docs/schema/ridl-overview).
- Read the matching pages: [Structs and enums](/docs/schema/structs-and-enums), [Services and methods](/docs/schema/services-and-methods) and [REST routes](/docs/schema/rest-routes).
