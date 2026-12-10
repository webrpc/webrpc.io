---
title: vs tRPC
description: webrpc gives a TypeScript server and client the same end-to-end types as tRPC, from one schema. The same schema also generates clients for many languages and platforms, with zero dependencies in the browser.
---

webrpc gives a TypeScript server and a TypeScript client the same end-to-end types that tRPC is known for, with **zero dependencies** in the browser. Both sides are generated from one schema, so after you regenerate, a changed method signature is a compile error in the server and in the client.

The same schema then does what a TypeScript router type can't:

- **Zero dependencies.** The generated TypeScript or JavaScript client is the whole client: one file with no imports. There is no runtime package to install and nothing extra in your bundle. A tRPC web client needs `@trpc/client`, with `@trpc/server` as a peer dependency, plus the server's router type. Outside the browser, with the default JSON settings, Go and Python use only the standard library, Swift uses only Foundation, and C# needs no package on .NET 6 or later. Rust, Kotlin and Dart use a few common libraries, such as serde, kotlinx.serialization and `http`.
- **Many languages and platforms.** webrpc generates clients for many languages and platforms, from web and desktop to mobile and server, all from a single schema. Nothing changes on the TypeScript side.
- **Built-in errors, plus your own.** webrpc has a fixed set of [built-in protocol errors](/docs/schema/errors#built-in-errors), such as `WebrpcBadRequest`, `WebrpcBadRoute`, `WebrpcEndpoint` and `WebrpcServerPanic`. On top of them you [declare your app's errors](/docs/schema/errors) in the schema, each with its own code, message and HTTP status, and every typed client gets a typed error for it. The JavaScript client throws the error JSON as is. tRPC has 21 fixed error codes, and you can't add one.
- **A contract other teams and repos can consume.** The schema is a file you review. Each team regenerates from it, with no access to the server's code. Coding agents edit the schema and `webrpc-gen` writes the rest.
- **Reproducible builds.** The built-in generators ship inside `webrpc-gen`, so one pinned version gives the same output on every machine.

tRPC is built for one case: a TypeScript server with TypeScript clients. Its typed calls need TypeScript on both ends: the client infers its types from the server's router type. A client in any other language gets no generated code from tRPC. You write its calls by hand against the [HTTP RPC specification](https://trpc.io/docs/rpc), or you export an [OpenAPI spec](https://trpc.io/docs/openapi), a feature still in alpha, and run another generator on it.

That limits your architecture, and it fits the AI era poorly. Teams and their coding agents now build clients and apps in many languages. webrpc gives each of them a typed client from the same schema. You keep the typed TypeScript experience, and you don't have to rebuild the API when the first Go service or mobile app arrives.

|                         | webrpc                                                                                                                                                                                    | tRPC                                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Languages               | Servers: Go, TypeScript, JavaScript, Python, Rust. Clients: those plus Swift, Kotlin, Dart, C#                                                                                            | TypeScript server and TypeScript client                                                                                                           |
| Schema                  | RIDL or JSON                                                                                                                                                                              | None. The client imports the type of the server's router                                                                                          |
| On the wire             | JSON over HTTP, `POST` by default                                                                                                                                                         | JSON over HTTP: `GET` for queries, `POST` for mutations, batched by default                                                                       |
| Browser calls           | Direct, with `fetch`                                                                                                                                                                      | Direct, with the tRPC client                                                                                                                      |
| Web client dependencies | None, one generated file                                                                                                                                                                  | `@trpc/client`, with `@trpc/server` as a peer dependency, plus the server's router type                                                           |
| Streaming               | SSE-style, server to client over plain HTTP: one long-lived response with JSON messages and optional keep-alive pings. Go, TypeScript, Python, Rust; C# client                            | Server to client. Subscriptions over SSE or WebSockets, with automatic reconnect. TypeScript only                                                 |
| Typed errors            | Built-in protocol errors, plus your own app errors declared in the schema with code, message and HTTP status. Methods list theirs with `+ error`; clients don't narrow by method yet      | 21 fixed codes; you can't add one. Typed error shapes for TypeScript clients, from `errorFormatter` and `.errors()`                               |
| Validation              | Generated servers check the request's JSON types from the schema (the JavaScript server checks only the top-level shape today). Value rules go in your handler, with Zod or any validator | Zod or any validator, set as the procedure's input, with value rules                                                                              |
| Schema changes          | Add optional fields freely. Renames break unless `+ json` keeps the old key. No breaking-change checker                                                                                   | The TypeScript compiler flags them when client and server build together. For other clients, the docs suggest `oasdiff` on the alpha OpenAPI spec |
| REST routes             | Opt in per method, such as `+ GET /pets/{id}`. Go, TypeScript, Python, Rust; C# client                                                                                                    | No. The third-party `trpc-to-openapi` package adds them                                                                                           |
| OpenAPI                 | [`openapi` target](/docs/generators/openapi): OpenAPI 3.0.0 for the RPC paths                                                                                                             | `@trpc/openapi`, in alpha. Needs TypeScript 7.1 beta and skips subscriptions                                                                      |
| Custom codegen          | Go templates, local or Git                                                                                                                                                                | No codegen                                                                                                                                        |
| Toolchain               | One binary                                                                                                                                                                                | npm packages and the TypeScript compiler                                                                                                          |
| License and cost        | MIT, free, no account, runs offline                                                                                                                                                       | MIT, free                                                                                                                                         |

Two limits on the webrpc side:

- **Caching.** webrpc uses `POST` by default and supports explicit `GET` [routes](/docs/schema/rest-routes). tRPC queries use `GET` by default, so they are [eligible for HTTP caching](https://trpc.io/docs/server/caching) once the server sets shared-cache headers. Batching is on by default in tRPC and puts several queries in one URL, which reduces CDN hits, so its docs send public queries through the non-batching link.
- **Routes and OpenAPI.** A route replaces the method's default `POST` path. The `openapi` target rejects a schema with a route today, so one schema gives you REST routes or an OpenAPI spec, not both.

## Coming from tRPC

These are the differences you will notice. Each one is a fact about how the two tools work.

- **A schema file.** tRPC infers types from the router. webrpc reads a RIDL or JSON schema, and you run `webrpc-gen` when it changes.
- **Queries.** tRPC queries use `GET` by default. webrpc uses `POST` by default, and a method can opt into an explicit `GET` [route](/docs/schema/rest-routes).
- **Streaming.** tRPC has [subscriptions](https://trpc.io/docs/server/subscriptions) over SSE or WebSockets. They reconnect automatically, and with tracked event IDs the handler can replay missed events from `lastEventId`. webrpc has SSE-style server-to-client [streaming](/docs/schema/streaming) over plain HTTP: one long-lived response with JSON messages and optional keep-alive pings.
- **React.** tRPC has TanStack Query hooks in `@trpc/tanstack-react-query`. The webrpc TypeScript client generates typed `queryKey` helpers for TanStack Query and SWR, and you write the hook call.
- **Validation.** Both work with Zod or any other validator. In tRPC the [validator](https://trpc.io/docs/server/validators) is the procedure's input definition. In webrpc the schema defines the input, and the generated server checks the request's JSON types from it (the JavaScript server checks only the top-level shape today). You add value rules such as min, max or format in your handler, with any validator, Zod included.
- **Errors.** tRPC has 21 fixed error codes, and you can't add one. It gives TypeScript clients typed error shapes. webrpc has a fixed set of built-in protocol errors too. On top of them you declare your own app errors in the schema, each with its own code, message and HTTP status.

## See also

- [vs Connect RPC](/docs/compare/connectrpc)
- [vs Stainless](/docs/compare/stainless)
- [vs hand-written](/docs/compare/vs-hand-written)

## Verified against

Checked 2026-12 against [webrpc v0.58.1](https://github.com/webrpc/webrpc/releases/tag/v0.58.1) and tRPC v11.36.9. The tRPC sources are its own docs: [FAQ](https://trpc.io/docs/faq), [HTTP RPC specification](https://trpc.io/docs/rpc), [Caching](https://trpc.io/docs/server/caching), [Subscriptions](https://trpc.io/docs/server/subscriptions), [Error handling](https://trpc.io/docs/server/error-handling), [Error formatting](https://trpc.io/docs/server/error-formatting), [Validators](https://trpc.io/docs/server/validators) and [OpenAPI (alpha)](https://trpc.io/docs/openapi). REST routes come from the third-party [trpc-to-openapi](https://github.com/mcampa/trpc-to-openapi).
