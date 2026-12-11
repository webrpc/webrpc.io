---
title: JavaScript
description: Generate a fetch client and a Request/Response server with no runtime dependencies. The client includes TanStack Query options, plain objects and error classes.
---

## Generate a client or server

The `javascript` target generates ES modules with no imports. The client uses the platform's `fetch`. The server takes a web-standard `Request` and returns a `Response`, so you choose the HTTP server that hosts it.

These commands use the [node-js example schema](https://github.com/webrpc/webrpc/blob/master/_examples/node-js/service.ridl):

```sh title="terminal"
webrpc-gen -schema=service.ridl -target=javascript -client -out=./client.gen.mjs
webrpc-gen -schema=service.ridl -target=javascript -server -out=./server.gen.mjs
```

## Call a method

```js title="client.mjs"
import { Example, UserNotFoundError } from './client.gen.mjs';

const api = new Example('http://localhost:4242', fetch);
try {
	const { user } = await api.getUser({ userId: 1 });
	console.log(user.username);
} catch (err) {
	if (!(err instanceof UserNotFoundError)) throw err;
	console.log(err.code, err.status, err.message);
}
```

Structs are plain objects with JSDoc types. Declared `bigint` fields travel as decimal strings in JSON and arrive as JavaScript `bigint` values, including inside lists and maps. Requests send the `Webrpc` header with generator and schema versions by default. For cross-origin requests, allow that header in your server's CORS configuration, or generate the client with `-webrpcHeader=false`.

## TanStack Query

The client generates plain options objects for TanStack Query v5. With the `api` above and a TanStack `QueryClient` called `cache`, fetch a user and invalidate all cached calls to that method:

```js
const { user } = await cache.fetchQuery(api.queryOptions.getUser({ userId: 1 }));
console.log(user.username);
await cache.invalidateQueries({ queryKey: api.queryKey.getUser() });
```

Use `mutationOptions` with `useMutation`, passing the request to `mutate`. Methods that upload or download files get mutation options only. TanStack Query is an application dependency only if you use it. The [React example](https://github.com/webrpc/webrpc/tree/master/_examples/tanstack-query) uses the same helpers with a TypeScript client.

## Serve a request

Implement each method in camelCase. The generated handler passes through your context as its first argument. It resolves to `null` for a path outside the service, so the host can try another route.

```js title="server.mjs"
import { serveExampleRpc, UserNotFoundError } from './server.gen.mjs';

const service = {
	async ping() {
		return {};
	},
	async getUser(_ctx, { userId }) {
		if (userId !== 1) throw new UserNotFoundError();
		return { user: { id: 1, username: 'alice' } };
	}
};

Bun.serve({
	port: 4242,
	async fetch(request) {
		return (await serveExampleRpc(service, {}, request)) ?? new Response(null, { status: 404 });
	}
});
```

On Node.js, adapt the incoming HTTP message to a `Request` and write the returned `Response`. The JavaScript target supports unary RPC and file transfers. Use the TypeScript target for explicit REST routes or output streaming. [Runnable Node.js adapter](https://github.com/webrpc/webrpc/blob/master/_examples/node-js/server.mjs)

## Migrating existing JavaScript code

- Replace `new User(...)` with an object literal and pass returned objects directly wherever you used `user.toJSON()`.
- Catch generated error classes with `instanceof`. Read `err.message` for the message and `err.name` for the error name. Schema and protocol errors extend `WebrpcError`.
- Use JavaScript `bigint` for arithmetic on returned bigint fields. To serialize these values outside the client, use its generated `JsonEncode` helper.
- Replace `createExampleApp(...)` with `serveExampleRpc(service, ctx, request)`. If you keep Express, mount the adapter before body-parsing middleware so the generated handler can read the body. [Migration guide and Express adapter](https://github.com/webrpc/webrpc/blob/master/MIGRATING.md)

## Next steps

- [Read the TypeScript generator](/docs/generators/typescript) if you can use types.
- [Follow the quick start](/docs/getting-started/quick-start) for the full setup.
