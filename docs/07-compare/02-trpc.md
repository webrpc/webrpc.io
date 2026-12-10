---
title: vs tRPC
description: webrpc gives a TypeScript server and client the same end-to-end types as tRPC, from one schema. The same schema also generates clients for many languages and platforms, with zero dependencies in the browser.
---

webrpc gives a TypeScript server and a TypeScript client the same end-to-end types that tRPC is known for, with **zero dependencies** in the browser. Both sides are generated from one schema, so a changed method shows up as a compile error in the server and in the client.

The same schema then does what a TypeScript router type can't:

- **Zero dependencies.** The generated TypeScript or JavaScript client is the whole client: one file with no imports. There is no runtime package to install and nothing extra in your bundle. A tRPC web client needs `@trpc/client`, with `@trpc/server` as a peer dependency, plus the server's router type. Outside the browser, Go and Python use only the standard library, Swift uses only Foundation, and C# needs no package on .NET 6 or later. Rust, Kotlin and Dart use a few common libraries, such as serde, kotlinx.serialization and `http`.
- **Many languages and platforms.** webrpc generates clients for many languages and platforms, from web and desktop to mobile and server, all from a single schema. Nothing changes on the TypeScript side.
- **Errors declared in the schema.** You [declare each error](/docs/schema/errors) once, with your own code, message and HTTP status, and every typed client gets a typed error for it. The JavaScript client throws the error JSON as is.
- **A contract other teams and repos can consume.** The schema is a file you review. Each team regenerates from it, with no access to the server's code. Coding agents edit the schema and `webrpc-gen` writes the rest.
- **Reproducible builds.** The built-in generators ship inside `webrpc-gen`, so one pinned version gives the same output on every machine.

tRPC is built for one case: a TypeScript server with TypeScript clients. Its server runs only in TypeScript, and its typed client needs the TypeScript type of the server's router. A client in any other language gets no generated code from tRPC. You write its calls by hand against the [HTTP RPC specification](https://trpc.io/docs/rpc), or you export an [OpenAPI spec](https://trpc.io/docs/openapi), a feature still in alpha, and run another generator on it.

That limits your architecture, and it fits the AI era poorly. Teams and their coding agents now build clients and apps in many languages. webrpc gives each of them a typed client from the same schema. You keep the typed TypeScript experience, and you don't have to rebuild the API when the first Go service or mobile app arrives.

|                         | webrpc                                                                                                                            | tRPC                                                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Languages               | Servers: Go, TypeScript, JavaScript, Python, Rust. Clients: those plus Swift, Kotlin, Dart, C#                                    | TypeScript server and TypeScript client                                                                                                           |
| Schema                  | RIDL or JSON                                                                                                                      | None. The client imports the type of the server's router                                                                                          |
| On the wire             | JSON over HTTP, `POST` by default                                                                                                 | JSON over HTTP: `GET` for queries, `POST` for mutations, batched by default                                                                       |
| Browser calls           | Direct, with `fetch`                                                                                                              | Direct, with the tRPC client                                                                                                                      |
| Web client dependencies | None, one generated file                                                                                                          | `@trpc/client`, with `@trpc/server` as a peer dependency, plus the server's router type                                                           |
| Streaming               | Server to client, as NDJSON over one HTTP response. Go, TypeScript, Python, Rust; C# client                                       | Server to client. Subscriptions over SSE or WebSockets, with automatic reconnect. TypeScript only                                                 |
| Typed errors            | Declared in the schema with code, message and HTTP status. Methods list theirs with `+ error`; clients don't narrow by method yet | 21 fixed codes. Typed error shapes for TypeScript clients, from `errorFormatter` and `.errors()`                                                  |
| Validation              | Types from the schema. No value rules such as min, max or format                                                                  | Any validator, such as Zod, with value rules                                                                                                      |
| Schema changes          | Add optional fields freely. Renames break unless `+ json` keeps the old key. No breaking-change checker                           | The TypeScript compiler flags them when client and server build together. For other clients, the docs suggest `oasdiff` on the alpha OpenAPI spec |
| REST routes             | Opt in per method, such as `+ GET /pets/{id}`. Go, TypeScript, Python, Rust; C# client                                            | No. The third-party `trpc-to-openapi` package adds them                                                                                           |
| OpenAPI                 | [`openapi` target](/docs/generators/openapi): OpenAPI 3.0.0 for the RPC paths                                                     | `@trpc/openapi`, in alpha. Needs TypeScript 7.1 beta and skips subscriptions                                                                      |
| Custom codegen          | Go templates, local or Git                                                                                                        | No codegen                                                                                                                                        |
| Toolchain               | One binary                                                                                                                        | npm packages and the TypeScript compiler                                                                                                          |
| License and cost        | MIT, free, no account, runs offline                                                                                               | MIT, free                                                                                                                                         |

Three limits on the webrpc side:

- **Caching.** webrpc uses `POST` by default and supports explicit `GET` [routes](/docs/schema/rest-routes). tRPC queries use `GET` by default, so they are [eligible for HTTP caching](https://trpc.io/docs/server/caching) once the server sets shared-cache headers. Batching is on by default in tRPC and puts several queries in one URL, which reduces CDN hits, so its docs send public queries through the non-batching link.
- **Routes and OpenAPI.** A route replaces the method's default `POST` path. The `openapi` target rejects a schema with a route today, so one schema gives you REST routes or an OpenAPI spec, not both.
- **Targets.** Streaming and routes are not in every generator. The JavaScript, Swift, Kotlin and Dart targets have neither today.

## Coming from tRPC

These are the differences you will notice. Each one is a fact about how the two tools work.

- **A schema file.** tRPC infers types from the router. webrpc reads a RIDL or JSON schema, and you run `webrpc-gen` when it changes.
- **Queries.** tRPC queries use `GET` by default. webrpc uses `POST` by default, and a method can opt into an explicit `GET` [route](/docs/schema/rest-routes).
- **Streaming.** tRPC has [subscriptions](https://trpc.io/docs/server/subscriptions) over SSE or WebSockets. They reconnect automatically, and with tracked event IDs the handler can replay missed events from `lastEventId`. A webrpc [stream](/docs/schema/streaming) goes from server to client as NDJSON over one HTTP response.
- **React.** tRPC has TanStack Query hooks in `@trpc/tanstack-react-query`. The webrpc TypeScript client generates typed `queryKey` helpers for TanStack Query and SWR, and you write the hook call.
- **Validation.** tRPC procedures take [Zod or another validator](https://trpc.io/docs/server/validators), with value rules. webrpc checks types: the generated TypeScript server checks the types of incoming JSON. Rules such as min, max or format go in your handler.
- **Errors.** tRPC has 21 fixed error codes, with typed error shapes for TypeScript clients. In webrpc you declare your own errors in the schema.

## See also

- [vs Connect RPC](/docs/compare/connectrpc)
- [vs Stainless](/docs/compare/stainless)
- [vs hand-written](/docs/compare/vs-hand-written)

## Verified against

Checked 2026-12 against [webrpc v0.58.1](https://github.com/webrpc/webrpc/releases/tag/v0.58.1) and tRPC v11.36.9. The tRPC sources are its own docs: [FAQ](https://trpc.io/docs/faq), [HTTP RPC specification](https://trpc.io/docs/rpc), [Caching](https://trpc.io/docs/server/caching), [Subscriptions](https://trpc.io/docs/server/subscriptions), [Error handling](https://trpc.io/docs/server/error-handling), [Error formatting](https://trpc.io/docs/server/error-formatting), [Validators](https://trpc.io/docs/server/validators) and [OpenAPI (alpha)](https://trpc.io/docs/openapi). REST routes come from the third-party [trpc-to-openapi](https://github.com/mcampa/trpc-to-openapi).
