---
title: TypeScript
description: Generate a typed TypeScript client for your web app, or a server, with the typescript target.
---

## Overview

The `typescript` target generates TypeScript for ES2022 or newer. It makes a client for web apps and a server for Node.js.

The generated file has **zero dependencies**: no imports and no packages to install. The client uses the platform's `fetch`, so it runs as it is in browsers, Node.js, Deno, Bun and workers.

## Generate a client

Use `-client` to generate the client for your web app:

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=typescript -client -out=./webapp/client.gen.ts
```

## Generate a server

Use `-server` to generate the server interface for Node.js:

```sh title="terminal"
webrpc-gen -schema=service.ridl -target=typescript -server -out=./server/server.gen.ts
```

## Use it

The generated file has a typed function for each method in your schema. Import it into your app and call the methods. Your editor shows the names and types.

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

## Example

The [hello-webrpc](/docs/getting-started/examples) example has a TypeScript web app that uses this client. The [node-ts](/docs/getting-started/examples) example has a Node.js server.

## Next steps

- [Follow the quick start](/docs/getting-started/quick-start) to generate a client.
- [Read the JavaScript generator](/docs/generators/javascript) for plain JavaScript.
