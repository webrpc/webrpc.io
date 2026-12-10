---
title: vs Connect RPC
description: webrpc and Connect RPC both generate typed servers and clients from a schema. Connect uses Protobuf, speaks gRPC and has every stream type. webrpc uses RIDL, JSON as its only encoding and one binary.
---

Connect RPC is the closest tool to webrpc. Both start from a schema, both generate servers and clients in several languages, and a browser calls both without a proxy.

Pick Connect when you want Protobuf, gRPC compatibility, or client and bidirectional streams. Pick webrpc when you want JSON as the only encoding, errors declared in the schema, your own URLs, and one binary in place of a Protobuf toolchain.

Connect RPC is a family of libraries started by Buf, and a [CNCF Sandbox project](https://www.cncf.io/projects/connect-rpc/) since 2024. You write a Protobuf schema and generate code with Buf or `protoc` plugins. One Connect server speaks the Connect protocol, gRPC and gRPC-Web.

|                         | webrpc                                                                                                  | Connect RPC                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Languages               | Servers: Go, TypeScript, JavaScript, Python, Rust. Clients: those plus Swift, Kotlin, Dart, C#          | Go and TypeScript: server and client. Swift, Kotlin (beta), Dart: client. Python (beta) and Rust (pre-1.0): server and client |
| Schema                  | RIDL or JSON                                                                                            | Protobuf                                                                                                                      |
| On the wire             | JSON over HTTP, every RPC call a `POST`                                                                 | JSON or binary Protobuf over HTTP. `POST`, with opt-in `GET` for methods without side effects. Also gRPC and gRPC-Web         |
| Browser calls           | Direct, with `fetch`                                                                                    | Direct, with Connect for Web                                                                                                  |
| Web client dependencies | None, one generated file                                                                                | `@connectrpc/connect`, `@connectrpc/connect-web` and `@bufbuild/protobuf`                                                     |
| Streaming               | Server to client, as NDJSON over one HTTP response. Go, TypeScript, Python, Rust; C# client             | Server, client and bidirectional. In browsers, client and bidirectional streams run over WebSocket when the server opts in    |
| Typed errors            | Declared in the schema with code, message and HTTP status; methods list theirs with `+ error`           | 16 fixed gRPC codes, plus Protobuf details decoded at run time. Not declared per method                                       |
| Validation              | Types from the schema. No value rules such as min, max or format                                        | Types from Protobuf. Value rules with Protovalidate                                                                           |
| Schema changes          | Add optional fields freely. Renames break unless `+ json` keeps the old key. No breaking-change checker | Protobuf field numbers, plus `buf breaking` to catch breaking changes                                                         |
| REST routes             | Opt in per method, such as `+ GET /pets/{id}`. Go, TypeScript, Python, Rust; C# client                  | Not in core. Vanguard maps `google.api.http` annotations, for Go only, in alpha                                               |
| OpenAPI                 | [`openapi` target](/docs/generators/openapi): OpenAPI 3.0.0 for the RPC paths                           | Not built in. A separate plugin, `protoc-gen-connect-openapi`, in the Connect org                                             |
| Custom codegen          | Go templates, local or Git                                                                              | Protobuf plugins                                                                                                              |
| Toolchain               | One binary                                                                                              | Buf CLI or `protoc`, plus plugins per language                                                                                |
| License and cost        | MIT, free, no account, runs offline                                                                     | Apache-2.0, free. The Buf Schema Registry is optional and has paid plans                                                      |

Three limits on the webrpc side:

- **Caching.** Every webrpc RPC call is a `POST`, so HTTP caches skip it unless the method has a `GET` [route](/docs/schema/rest-routes). Connect has [opt-in `GET`](https://connectrpc.com/docs/go/get-requests-and-caching) for methods marked as free of side effects.
- **Routes and OpenAPI.** A route replaces the method's default `POST` path. The `openapi` target rejects a schema with a route today, so one schema gives you REST routes or an OpenAPI spec, not both.
- **Targets.** Streaming and routes are not in every generator. The JavaScript, Swift, Kotlin and Dart targets have neither today.

## Pick webrpc when

- You want JSON as the only encoding. Connect can also send JSON, and `curl` works against it. With webrpc there is no binary mode to choose and no Protobuf runtime in your bundle.
- You want plain JSON values. Connect's JSON follows the [Protobuf JSON mapping](https://protobuf.dev/programming-guides/json/): 64-bit integers travel as strings, and a field at its default value, such as `0`, `""` or `false`, is left out unless the server is set to emit it. webrpc sends integers as JSON numbers, and writes a required field even at its zero value. It has a separate `bigint` type, sent as a string, for values that need more than 53 bits.
- You want errors in the schema. You [declare each error](/docs/schema/errors) with your own code, message and HTTP status, and a method lists the ones it returns. Connect has the [16 gRPC codes](https://connectrpc.com/docs/go/errors). Its error details are Protobuf messages that the client decodes at run time, and the schema does not say which errors a method returns.
- You want to choose the URLs. A webrpc method can opt into a route such as `+ GET /pets/{id}`. Connect paths are fixed as `/package.Service/Method`. [Vanguard](https://github.com/connectrpc/vanguard-go) adds REST paths for Go servers, and is in alpha.
- You want **zero dependencies in the browser**: the web client is one generated file with no imports. A Connect web client imports three npm packages.
- You want streams that any HTTP tool can read. A webrpc stream is one JSON message per line. Connect wraps each stream message in a few bytes of binary framing, in JSON mode too.
- You want one tool to install. `webrpc-gen` is one binary with every built-in generator inside. Connect needs the Buf CLI or `protoc`, plus plugins per language: two for Go and one for TypeScript.
- You want less server CPU for JSON. In [our benchmarks](/#benchmarks), in the 2026-12-09 run, webrpc made the most requests per second in the browser, and used about a third less server CPU per request than Connect with JSON.

## Pick Connect RPC when

- You already use Protobuf or gRPC, or gRPC clients and servers need to talk to yours. One Connect server speaks all three protocols.
- You need client or bidirectional streaming. Connect has all four RPC kinds. In browsers, client and bidirectional streams [run over WebSocket](https://connectrpc.com/docs/web/streaming/) since connect-go v2.2.0 and connect-es v2.4.0, both from December 2026, and the server has to opt in. webrpc streams go from server to client only.
- You want a check for breaking schema changes. Protobuf field numbers keep a rename safe in binary, and [`buf breaking`](https://buf.build/docs/breaking/) flags breaking changes in CI. webrpc has no such checker.
- You want cacheable `GET` calls without leaving the RPC layer.
- You want binary Protobuf on the wire.
- You want value rules in the schema. Connect's own guides use Protovalidate. RIDL has types, but no rules such as min, max or format.
- You want CNCF governance and a large user base. `@connectrpc/connect` had about 10 million weekly npm downloads in December 2026.

## See also

- [vs gRPC](/docs/compare/vs-grpc)
- [vs tRPC](/docs/compare/trpc)
- [Alternative to Stainless](/docs/compare/stainless)

## Verified against

Checked 2026-12 against [webrpc v0.58.1](https://github.com/webrpc/webrpc/releases/tag/v0.58.1), connect-go v2.2.0 and connect-es v2.4.0. The Connect sources are its own docs and repos: [Introduction](https://connectrpc.com/docs/introduction), [Protocol](https://connectrpc.com/docs/protocol), [FAQ](https://connectrpc.com/docs/faq), [GET requests and caching](https://connectrpc.com/docs/go/get-requests-and-caching), [Web streaming](https://connectrpc.com/docs/web/streaming/), [Go errors](https://connectrpc.com/docs/go/errors), [Web errors](https://connectrpc.com/docs/web/errors), [Go getting started](https://connectrpc.com/docs/go/getting-started), [Generating code for the web](https://connectrpc.com/docs/web/generating-code), [vanguard-go](https://github.com/connectrpc/vanguard-go) and [protoc-gen-connect-openapi](https://github.com/connectrpc/protoc-gen-connect-openapi). Also [buf breaking](https://buf.build/docs/breaking/), [Buf pricing](https://buf.build/pricing), the [Protobuf JSON mapping](https://protobuf.dev/programming-guides/json/) and the [CNCF project page](https://www.cncf.io/projects/connect-rpc/).
