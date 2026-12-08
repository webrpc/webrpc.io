---
title: Examples
description: Runnable example apps in the webrpc repo, from a Go server with a web client to a Node.js server.
---

## Example apps

The [webrpc repo](https://github.com/webrpc/webrpc/tree/master/_examples) ships these examples.

| Example                                                                                       | Server                 | Client                            | What it shows                                                                    |
| --------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------- | -------------------------------------------------------------------------------- |
| [hello-webrpc](https://github.com/webrpc/webrpc/tree/master/_examples/hello-webrpc)           | Go                     | TypeScript web app                | The smallest full app. Start here.                                               |
| [golang-basics](https://github.com/webrpc/webrpc/tree/master/_examples/golang-basics)         | Go                     | Go                                | A Go server and a Go client, with services split by package.                     |
| [golang-imports](https://github.com/webrpc/webrpc/tree/master/_examples/golang-imports)       | Go                     | Go                                | A schema that imports other `.ridl` files.                                       |
| [golang-api-acl](https://github.com/webrpc/webrpc/tree/master/_examples/golang-api-acl)       | Go                     | Go                                | Per-method ACL with JWT sessions. See [Auth and ACL](/docs/guides/auth-and-acl). |
| [rust-basics](https://github.com/webrpc/webrpc/tree/master/_examples/rust-basics)             | Rust (axum)            | Rust (reqwest)                    | The golang-basics schema in Rust, with a file upload and client tests.           |
| [python-basics](https://github.com/webrpc/webrpc/tree/master/_examples/python-basics)         | Python (WSGI)          | Python                            | A server, client and tests on the Python standard library alone.                 |
| [python-frameworks](https://github.com/webrpc/webrpc/tree/master/_examples/python-frameworks) | FastAPI, Flask, Django | Python (httpx, requests, aiohttp) | One service mounted in each framework, and the async client.                     |
| [node-ts](https://github.com/webrpc/webrpc/tree/master/_examples/node-ts)                     | Node.js (TypeScript)   | TypeScript web app                | A Node.js server with a TypeScript client.                                       |
| [webrpc-streaming](https://github.com/webrpc/webrpc/tree/master/_examples/webrpc-streaming)   | Go                     | TypeScript web app                | A chat app that streams messages from the server over SSE.                       |

## Run hello-webrpc

Clone the repo, then run the example from its folder.

```sh title="terminal"
cd _examples/hello-webrpc
make bootstrap
make run-server
make run-client
```

Open the web app and check the browser console. You will see the RPC calls.

## Regenerate the code

Each example has a `Makefile` with the `webrpc-gen` commands it runs. Read it to see the exact flags.

```make title="Makefile (excerpt)"
generate-server: build
	webrpc-gen -schema=hello-api.ridl -target=golang -pkg=main -server -out=./server/hello_api.gen.go

generate-client: build
	webrpc-gen -schema=hello-api.ridl -target=typescript -client -out=./webapp/client.gen.ts
```

> [!TIP]
> Copy `hello-webrpc` when you start a new app. Replace its schema with yours, then regenerate.

## Next steps

- [Run the quick start](/docs/getting-started/quick-start) to build the same setup yourself.
- [Pick a generator](/docs/generators/go) for your language.
