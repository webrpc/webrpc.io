---
title: vs Twirp
description: webrpc follows the same design as Twirp, with a RIDL schema and a single-binary toolchain.
---

webrpc is inspired by gRPC and Twirp. It has the same architecture and a similar workflow. Much of the webrpc Go library comes from the Twirp project.

The main differences are the schema, the streaming support, and the toolchain.

|                         | webrpc                                      | Twirp                        |
| ----------------------- | ------------------------------------------- | ---------------------------- |
| Schema                  | RIDL or JSON                                | Protobuf                     |
| On the wire             | JSON over HTTP                              | Protobuf or JSON over HTTP   |
| Browser calls           | Direct, with `fetch`                        | Direct, with JSON            |
| Web client dependencies | None, one generated file                    | Protobuf runtime             |
| Streaming               | SSE-style, server to client over plain HTTP | No                           |
| Typed errors            | Declared per schema and per method          | Fixed code set plus metadata |
| REST routes             | Opt in per method                           | No                           |
| Custom codegen          | Go templates, local or Git                  | protoc plugin binaries       |
| Toolchain               | One binary                                  | protoc plus plugins          |

## Pick webrpc for

- A RIDL schema, or JSON, instead of Protobuf
- **Zero runtime dependencies**: the generated TypeScript and JavaScript clients and servers use web APIs without a Protobuf runtime
- SSE-style server-to-client streaming over plain HTTP
- Errors that you declare in your own schema
- Templates you can write and load from a folder or Git repo

## Pick Twirp for

- A Protobuf schema
- Protobuf over HTTP

## See also

- [vs gRPC](/docs/compare/vs-grpc)
- [vs tRPC](/docs/compare/trpc)
- [vs Connect RPC](/docs/compare/connectrpc)
- [vs OpenAPI](/docs/compare/vs-openapi)
- [vs Stainless](/docs/compare/stainless)
