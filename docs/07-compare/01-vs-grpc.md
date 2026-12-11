---
title: vs gRPC
description: webrpc uses the gRPC workflow with JSON that matches your schema, over HTTP. gRPC uses binary Protobuf over HTTP/2.
---

webrpc follows the gRPC workflow. You write a schema, then generate servers and clients. Both have typed errors and streaming.

The wire format differs. webrpc sends JSON over HTTP. gRPC sends Protobuf over HTTP/2.

|                         | webrpc                                      | gRPC                              |
| ----------------------- | ------------------------------------------- | --------------------------------- |
| Schema                  | RIDL or JSON                                | Protobuf                          |
| On the wire             | JSON over HTTP                              | Protobuf over HTTP/2              |
| Browser calls           | Direct, with `fetch`                        | Needs grpc-web or a gateway       |
| Web client dependencies | None, one generated file                    | grpc-web and Protobuf runtimes    |
| Streaming               | SSE-style, server to client over plain HTTP | Bidirectional, over HTTP/2        |
| Typed errors            | Declared per schema and per method          | Status codes plus details         |
| REST routes             | Opt in per method                           | Via gateway annotations           |
| Custom codegen          | Go templates, local or Git                  | protoc plugin binaries            |
| Toolchain               | One binary                                  | protoc plus a plugin per language |

## Pick webrpc for the web

A browser calls a webrpc server with `fetch`. You do not need a grpc-web proxy or a gateway. The generated web client has **zero dependencies in the browser**. It is one file, with no grpc-web or Protobuf runtime in your bundle. The generated TypeScript and JavaScript servers also run without a runtime package.

## Pick gRPC for service to service

Pick gRPC when every hop is service to service. It fits when you need bidirectional streams or binary throughput. webrpc is not as fast as gRPC in that case.

## See also

- [vs Connect RPC](/docs/compare/connectrpc)
- [vs OpenAPI](/docs/compare/vs-openapi)
- [vs Twirp](/docs/compare/vs-twirp)
- [vs hand-written](/docs/compare/vs-hand-written)
