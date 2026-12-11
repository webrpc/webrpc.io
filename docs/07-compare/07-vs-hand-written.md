---
title: vs hand-written
description: A schema and generated code compared with servers and clients you write by hand.
---

Hand-written APIs have no schema. Every client is code you write and keep in sync with the server.

With webrpc, you change the schema and run one command. Each team gets the update, and the compiler shows what broke.

|                         | webrpc                                      | By hand            |
| ----------------------- | ------------------------------------------- | ------------------ |
| Schema                  | RIDL or JSON                                | None               |
| On the wire             | JSON over HTTP                              | Whatever you wrote |
| Browser calls           | Direct, with `fetch`                        | Direct             |
| Web client dependencies | None, one generated file                    | None               |
| Streaming               | SSE-style, server to client over plain HTTP | Build it yourself  |
| Typed errors            | Declared per schema and per method          | By convention      |
| REST routes             | Opt in per method                           | Native             |
| Custom codegen          | Go templates, local or Git                  | Not applicable     |
| Toolchain               | One binary                                  | None               |

## Pick webrpc when

- Several clients in several languages call the same server
- You want the types to match across the server and every client
- You want a typed web client in one file, or a TypeScript or JavaScript request handler, with **zero runtime dependencies**

## Pick by hand when

- You want native REST routes on every endpoint. webrpc opts in per method.

## See also

- [vs gRPC](/docs/compare/vs-grpc)
- [vs tRPC](/docs/compare/trpc)
- [vs OpenAPI](/docs/compare/vs-openapi)
