---
title: vs tRPC
description: webrpc generates typed servers and clients in many languages from one schema. tRPC infers types from a TypeScript router, with no schema and no codegen.
---

tRPC shares types between a TypeScript server and a TypeScript client. There is no schema file and no build step. The client infers its types from the server's router.

webrpc starts from a schema. One RIDL or JSON file goes through `webrpc-gen` and comes out as typed servers, typed clients and an OpenAPI spec, in TypeScript, Go, Python, Rust and more. Both send JSON over HTTP.

|                         | webrpc                                       | tRPC                                         |
| ----------------------- | -------------------------------------------- | -------------------------------------------- |
| Schema                  | RIDL or JSON                                 | None, types come from the TypeScript router  |
| Languages               | Many, see [generators](/docs/generators/go)  | TypeScript server and TypeScript client      |
| On the wire             | JSON over HTTP                               | JSON over HTTP                               |
| Browser calls           | Direct, with `fetch`                         | Direct, with the tRPC client                 |
| Web client dependencies | None, one generated file                     | `@trpc/client` plus the server's router type |
| Streaming               | Server to client, over plain HTTP            | Subscriptions over SSE or WebSockets         |
| Typed errors            | Declared per schema and per method           | Fixed code set plus an error formatter       |
| REST routes             | Opt in per method                            | No                                           |
| OpenAPI                 | [`openapi` target](/docs/generators/openapi) | `@trpc/openapi` package, in alpha            |
| Custom codegen          | Go templates, local or Git                   | No codegen                                   |
| Toolchain               | One binary                                   | npm packages and the TypeScript compiler     |

## Pick webrpc when

- Not every side is TypeScript. A Go or Rust server, a web app, and Swift or Kotlin mobile apps all call the same API.
- Clients live in other repos or belong to other teams. Each one regenerates from the schema, with no access to the server's code.
- The contract should be a file you review. Coding agents edit the schema and `webrpc-gen` writes the rest.
- You want **zero dependencies in the browser**: the web client is one generated file.
- You want reproducible builds. [Pin the generator version](/docs/write-your-own/local-and-git-targets) and get the same output on every machine.

## Pick tRPC when

- The server and every client are TypeScript, ideally in one monorepo.
- You want no schema and no build step. Change a procedure and the client's types follow.
- You lean on its React and TanStack Query integrations.

## See also

- [vs Connect RPC](/docs/compare/vs-connectrpc)
- [vs Stainless](/docs/compare/vs-stainless)
- [vs hand-written](/docs/compare/vs-hand-written)
