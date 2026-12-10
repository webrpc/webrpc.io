---
title: vs Connect RPC
description: webrpc and Connect RPC both generate typed servers and clients from a schema. Connect uses Protobuf and also speaks gRPC. webrpc uses RIDL and plain JSON over HTTP.
---

Connect RPC is a family of libraries from Buf, now a CNCF sandbox project. You write a Protobuf schema and generate code with Buf or protoc plugins. One Connect server speaks the Connect protocol, gRPC and gRPC-Web. The Connect protocol carries JSON or binary Protobuf over HTTP.

webrpc keeps one protocol: plain JSON over HTTP. The schema is RIDL or JSON, and `webrpc-gen` is the only tool you install.

|                         | webrpc                                       | Connect RPC                                            |
| ----------------------- | -------------------------------------------- | ------------------------------------------------------ |
| Schema                  | RIDL or JSON                                 | Protobuf                                               |
| On the wire             | JSON over HTTP                               | JSON or binary Protobuf over HTTP                      |
| gRPC compatible         | No                                           | Yes, serves and calls gRPC and gRPC-Web                |
| Browser calls           | Direct, with `fetch`                         | Direct, with Connect for Web                           |
| Web client dependencies | None, one generated file                     | `@connectrpc/connect` and the Protobuf-ES runtime      |
| Streaming               | Server to client, over plain HTTP            | All stream types, client streaming limited in browsers |
| Typed errors            | Declared per schema and per method           | gRPC-style codes plus error details                    |
| REST routes             | Opt in per method                            | Via `google.api.http` annotations and Vanguard (Go)    |
| OpenAPI                 | [`openapi` target](/docs/generators/openapi) | Not built in, Protobuf is the spec                     |
| Custom codegen          | Go templates, local or Git                   | Protobuf plugins                                       |
| Toolchain               | One binary                                   | Buf CLI or protoc, plus a plugin per language          |

## Pick webrpc when

- You want plain JSON on every call, readable in the network tab and with `curl`, and no Protobuf in the stack.
- You want **zero dependencies in the browser**: the web client is one generated file, with no Protobuf runtime in your bundle.
- You want errors declared per method and an OpenAPI spec from the same schema.
- You need a new target. A generator is a [Go template](/docs/write-your-own/template-basics), loaded from a folder or a pinned Git tag.

## Pick Connect RPC when

- You already use Protobuf or gRPC, or gRPC clients and servers need to talk to yours.
- You need client or bidirectional streaming, or binary Protobuf on the wire.
- You want Buf's tooling around the schema.

## See also

- [vs gRPC](/docs/compare/vs-grpc)
- [vs tRPC](/docs/compare/vs-trpc)
- [vs Stainless](/docs/compare/vs-stainless)
