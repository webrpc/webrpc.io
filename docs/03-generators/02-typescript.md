---
title: TypeScript
description: Generate a typed TypeScript client for your web app, or a server, with the typescript target.
---

## Overview

The `typescript` target generates TypeScript for ES2022 or newer. It generates a fetch client and a server handler that accepts a web-standard `Request` and resolves to a `Response` or `null`.

The generated file has **zero dependencies**: no imports and no packages to install. The client uses the platform's `fetch`, so it runs as it is in browsers, Node.js, Deno, Bun and workers.

## Generate a client

Use `-client` to generate the client for your web app:

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=typescript -client -out=./webapp/client.gen.ts
```

## Generate a server

Use `-server` to generate the service interface and the request handler:

```sh title="terminal"
webrpc-gen -schema=service.ridl -target=typescript -server -out=./server/server.gen.ts
```

Generated TypeScript compiles with `noUnusedLocals` enabled. The generator emits the RPC URL and JSON POST helpers only when a method uses them, so a REST-only client can use the same compiler settings as your app.

## Requests and responses

For an ordinary RPC method the client sends a JSON object with named arguments and reads an object with named results. A succinct method takes its input and returns its output directly. For example, a succinct string result is a JSON string. A non-object result for a method with named outputs, or a malformed declared bigint, raises `WebrpcBadResponseError`.

The server passes handlers only declared arguments and struct fields, including in REST bodies. The client decodes every JSON result and stream message against the method’s outputs, even in schemas without `bigint`. Undeclared struct keys are dropped at every depth, including inside lists and map values. Map keys and `any` contents are preserved. A null optional response field stays `null`, and a method with no outputs resolves to `{}`.

When calling `JsonDecode(data, type)` directly, use its return value. A decoded struct is a new object. Lists and maps are copied when one of their elements changes, so the input can be frozen.

A schema `bigint` travels as a decimal string and arrives as native `bigint`, even inside maps, nested lists, aliases, recursive structs and stream messages. For example, `"9007199254740993"` decodes exactly. A JSON number or `null` in a required bigint slot is an error. In an `any` field, a native bigint is sent as a decimal string and a received string stays a string. TanStack Query keys use the same decimal strings.

The server validates request fields and collection elements before calling the handler. For object requests, send an object with `Content-Type: application/json`. A method without arguments accepts `{}`, an empty body or JSON `null`. A succinct string or list input takes its value directly. Byte lists sent as strings must use standard padded base64, including inside maps. Invalid input gets HTTP 400. The default limits are 100 KiB for JSON and 32 MiB for multipart. Set `maxBodySize` and `maxUploadSize` in the fourth argument to `serve<Service>Rpc`; an oversized body gets HTTP 413.

The client uses the first declared [REST route](/docs/schema/rest-routes). It rejects a missing or null path parameter with `WebrpcBadRequestError` before sending. A failed fetch rejects with `WebrpcRequestFailedError`. Aborting a unary call rejects with the abort reason. The client sets the `Webrpc` header and sets `Content-Type` on JSON requests. A user-supplied header with the same name in any letter case is ignored. Generate with `-webrpcHeader=false` to supply your own `Webrpc` value. See [client error classes](/docs/schema/errors#typescript) for handling server errors.

## TanStack Query

The client generates options that TanStack Query v5 accepts directly. In this React hook, `listTodos` takes no input. The mutation takes its request when you call `addTodo.mutate({ title })`. After a successful write, the list is invalidated and active subscribers refetch it.

```ts title="useTodos.ts"
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Todos } from './client.gen';

const api = new Todos(window.location.origin, fetch);

export function useTodos() {
	const cache = useQueryClient();
	const todos = useQuery(api.queryOptions.listTodos());
	const addTodo = useMutation({
		...api.mutationOptions.addTodo(),
		onSuccess: () => cache.invalidateQueries({ queryKey: api.queryKey.listTodos() })
	});
	return { todos, addTodo };
}
```

For methods with inputs, `queryOptions.method(req)` supplies both the cache key and a query function that forwards TanStack's abort signal. Use `queryKey.method(req)` to invalidate one request or `queryKey.method()` for all requests to that method. Headers are outside the key. If results depend on the signed-in user, give each user a separate cache or include the account ID in your key.

The options are plain objects. The generated client imports no TanStack packages. Uploads and downloads get mutation options only, and stream methods get neither helper. [Run the Todo example](https://github.com/webrpc/webrpc/tree/master/_examples/tanstack-query)

## Streaming

In v0.58.0 and later, a `=> stream (...)` method on the server takes a typed `WebrpcStreamWriter<T>` as its third argument and returns `Promise<void>`.

```ts title="server.ts"
const petStore: PetStoreServer<Ctx> = {
	async watchPets(_ctx, _req, stream) {
		for await (const event of pets.subscribe({ signal: stream.signal })) {
			await stream.write(event);
		}
	}
};
```

- Call `await stream.write(message)` one message at a time; calling `write` while another is waiting rejects.
- `stream.signal` is an `AbortSignal` that aborts when the client disconnects or the method finishes.
- Return to close the stream. Throw a `WebrpcError` to send it as the final frame; any other thrown error sends `WebrpcEndpoint`.
- Keep-alive pings are sent every 10 seconds (`DefaultStreamKeepAliveInterval`). Pass `{ streamKeepAliveInterval }` as the fourth argument to `serve<Service>Rpc` to change the interval in ms (`0` or unset = 10 s, negative = off). Generated TypeScript clients assume pings at least every ~10 seconds (11 s idle timeout), so only raise or disable it for clients without that limit.
- On `node:http`, write `response.body` with `pipeline(Readable.fromWeb(response.body), res)` rather than `.pipe(res)` so disconnects abort `stream.signal`, and turn off response buffering or compression on streaming routes.

On the client, `onError(error, reconnect)` receives a `WebrpcError`. A malformed message ends the stream with `WebrpcBadResponseError`. A truncated final line or an 11-second idle timeout gives `WebrpcStreamLostError`. Calling `abort()` stops further message delivery and reports `WebrpcClientAbortedError`. Retry a lost connection with `reconnect()` when your application can safely start the method again.

## Example

The [hello-webrpc](/docs/getting-started/examples) example has a TypeScript web app that uses this client. The [node-ts](/docs/getting-started/examples) example has a Node.js server.

## Next steps

- [Follow the quick start](/docs/getting-started/quick-start) to generate a client.
- [Read the JavaScript generator](/docs/generators/javascript) for plain JavaScript.
