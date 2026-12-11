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

Structs are plain objects with JSDoc types. Declared `bigint` fields travel as decimal strings in JSON and arrive as JavaScript `bigint` values, including inside lists and maps. A JSON number or `null` in a required bigint result raises `WebrpcBadResponseError`. Requests send the `Webrpc` header with generator and schema versions by default. For cross-origin requests, allow that header in your server's CORS configuration, or generate the client with `-webrpcHeader=false`.

The client decodes every JSON result and stream message against the method’s outputs, even without a declared `bigint`. A result struct contains only declared fields, including inside lists and maps. Map keys and values typed as `any` retain their application data. An optional response field sent as `null` stays `null`; a method with no outputs resolves to `{}`.

### Type-check JavaScript

The generated JSDoc describes method arguments, results and TanStack Query helpers. To check both generated files locally with TypeScript, run:

```sh title="terminal"
tsc --allowJs --checkJs --noEmit --target ES2022 --module NodeNext client.gen.mjs server.gen.mjs
```

The supported `checkJs` configuration uses TypeScript’s default non-strict mode. Keep struct and alias names distinct from generated classes when using `checkJs`; for example, a typedef and a service class with the same name produce a duplicate identifier.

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

On Node.js, attach a request body only when the incoming HTTP message has one, and pipe the response body so files and stream messages reach the client as they arrive. [Runnable Node.js adapter](https://github.com/webrpc/webrpc/blob/master/_examples/node-js/server.mjs)

The server decodes inputs from their schema types, including maps, lists, aliases and nested structs. Only declared arguments and struct fields reach your handler, including for REST bodies. To accept arbitrary keys, declare a map or an `any` field. Invalid input gets HTTP 400 before your handler runs. JSON requests with a body require `Content-Type: application/json`. The default size limits are 100 KiB for JSON and 32 MiB for multipart. Pass `{ maxBodySize, maxUploadSize }` as the fourth argument to change them in bytes. A download can return `withStatus(status, result)`; a 204 or 205 has no body.

## REST routes and output streams

Declare `+ GET /users/{userId}` on `GetUser` and the same `api.getUser({ userId: 1 })` calls `GET /users/1` under your base path. The server accepts every declared route for the method, and the client uses the first. A missing path value rejects before fetch. A GET route also answers HEAD with headers only. [Path parameters, query strings and status codes](/docs/schema/rest-routes)

For a method with `=> stream (...)`, the handler takes a third argument. Await each `stream.write(message)` and use `stream.signal` to stop work when the client disconnects. On the client, pass `onMessage` and `onError` to the generated method. It returns `{ abort, closed }`. Messages are newline-delimited JSON; declared bigint fields arrive as native bigint values. A malformed message ends the stream with `WebrpcBadResponseError`, a truncated final line gives `WebrpcStreamLostError`, and a local abort gives `WebrpcClientAbortedError`. [Streaming examples](/docs/schema/streaming)

## Migrating existing JavaScript code

- Replace `new User(...)` with an object literal and pass returned objects directly wherever you used `user.toJSON()`.
- Catch generated error classes with `instanceof`. Read `err.message` for the message and `err.name` for the error name. Schema and protocol errors extend `WebrpcError`.
- Use JavaScript `bigint` for arithmetic on returned bigint fields. To serialize these values outside the client, use its generated `JsonEncode` helper.
- Replace `createExampleApp(...)` with `serveExampleRpc(service, ctx, request)`. If you keep Express, mount the adapter before body-parsing middleware so the generated handler can read the body. [Migration guide and Express adapter](https://github.com/webrpc/webrpc/blob/master/MIGRATING.md)

## Next steps

- [Read the TypeScript generator](/docs/generators/typescript) if you can use types.
- [Follow the quick start](/docs/getting-started/quick-start) for the full setup.
