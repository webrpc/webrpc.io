---
title: vs tRPC
description: webrpc generates typed servers in five languages and clients in nine from one schema. tRPC shares types between a TypeScript server and a TypeScript client, with no schema and no codegen.
---

Pick tRPC when the server and every client are TypeScript and build together. Pick webrpc when a client is in another language, another repo or another team.

tRPC has no schema file and no codegen step. The client infers procedure types from the exported TypeScript router type. Procedures can still have runtime validators.

webrpc starts from a schema. One RIDL or JSON file goes through `webrpc-gen` and comes out as typed servers and typed clients. Both tools send JSON over HTTP.

The tRPC docs draw the same line, in [Further reading](https://github.com/trpc/trpc/blob/main/www/v11/docs/further-reading.md):

> It's designed for monorepos, as you need to export/import the type definitions from/to your server.
>
> If you already work in a team where languages are mixed or have third-party consumers over whom you have no control, you should create a language-agnostic GraphQL-API.

webrpc covers that second case with a schema and plain JSON over HTTP.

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

## Pick webrpc when

- Not every side is TypeScript. A Go or Rust server, a web app, and Swift or Kotlin mobile apps all call the same API. tRPC's client and server are TypeScript. Other languages reach a tRPC server through its alpha OpenAPI output or hand-written HTTP calls.
- Clients live in other repos or belong to other teams. Each one regenerates from the schema, with no access to the server's code.
- The contract should be a file you review. Coding agents edit the schema and `webrpc-gen` writes the rest.
- Errors should mean the same thing in every language. You [declare each error](/docs/schema/errors) once, with your own code, message and HTTP status, and every typed client gets a typed error for it. The JavaScript client throws the error JSON as is. tRPC has 21 fixed codes, and its typed error shapes exist only in TypeScript.
- You want **zero dependencies in the browser**: the web client is one generated file with no imports.
- You want reproducible builds. The built-in generators ship inside `webrpc-gen`, so one pinned version gives the same output on every machine.

## Pick tRPC when

- The server and every client are TypeScript, ideally in one monorepo.
- You want no separate IDL and no client code-generation step. Change a procedure and the client's types follow.
- You want built-in React and TanStack Query hooks. The webrpc TypeScript client generates typed `queryKey` helpers for TanStack Query and SWR, but not hooks.
- You want input validation with value rules, from [Zod or another validator](https://trpc.io/docs/server/validators). RIDL has types, but no rules such as min, max or format.
- You want queries that use `GET` by default and are eligible for HTTP caching.
- You want [subscriptions](https://trpc.io/docs/server/subscriptions) with reconnect built in. SSE and WebSocket subscriptions reconnect automatically. With tracked event IDs, either transport lets the handler replay missed events from `lastEventId`.

## See also

- [vs Connect RPC](/docs/compare/connectrpc)
- [Alternative to Stainless](/docs/compare/stainless)
- [vs hand-written](/docs/compare/vs-hand-written)

## Verified against

Checked 2026-12 against [webrpc v0.58.1](https://github.com/webrpc/webrpc/releases/tag/v0.58.1) and tRPC v11.36.9. The tRPC sources are its own docs: [Further reading](https://github.com/trpc/trpc/blob/main/www/v11/docs/further-reading.md), [FAQ](https://trpc.io/docs/faq), [HTTP RPC specification](https://trpc.io/docs/rpc), [Caching](https://trpc.io/docs/server/caching), [Subscriptions](https://trpc.io/docs/server/subscriptions), [Error handling](https://trpc.io/docs/server/error-handling), [Error formatting](https://trpc.io/docs/server/error-formatting), [Validators](https://trpc.io/docs/server/validators) and [OpenAPI (alpha)](https://trpc.io/docs/openapi). REST routes come from the third-party [trpc-to-openapi](https://github.com/mcampa/trpc-to-openapi).
