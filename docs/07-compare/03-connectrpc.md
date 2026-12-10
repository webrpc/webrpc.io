---
title: vs Connect RPC
description: webrpc generates typed servers and clients from one readable schema, with one binary, plain JSON and errors declared in the schema. Connect RPC needs a Protobuf toolchain and a Protobuf runtime in the browser.
---

webrpc and Connect RPC solve the same problem. Both generate typed servers and clients in several languages from one schema, and a browser calls both without a proxy. webrpc does it with less to install, plain JSON on the wire and **zero dependencies** in the browser:

- **Zero dependencies.** The generated TypeScript or JavaScript client is the whole client: one file with no imports. There is no runtime package to install and nothing extra in your bundle. A Connect web client imports three npm packages: `@connectrpc/connect`, `@connectrpc/connect-web` and `@bufbuild/protobuf`. Outside the browser, Go and Python use only the standard library, Swift uses only Foundation, and C# needs no package on .NET 6 or later. Rust, Kotlin and Dart use a few common libraries, such as serde, kotlinx.serialization and `http`.
- **One binary, not a Protobuf toolchain.** `webrpc-gen` is one binary with every built-in generator inside. Connect needs the Buf CLI or `protoc`, plus plugins per language: two for Go and one for TypeScript.
- **Plain JSON for structured messages.** Connect can also send JSON, and `curl` works against it. With webrpc there is no Protobuf-style binary codec to choose and no Protobuf runtime in your bundle. File methods are the one exception: they use multipart uploads and raw downloads.
- **No Protobuf JSON quirks.** Connect's JSON follows the [Protobuf JSON mapping](https://protobuf.dev/programming-guides/json/): 64-bit integers travel as strings, and a scalar field with implicit presence is left out at its default value, such as `0`, `""` or `false`. A field with explicit presence is kept when set. webrpc structs emit required fields at their zero value, unless you customize the output. A webrpc `int64` is a JSON number, so choose `bigint`, which travels as a string, when JavaScript must keep large integers.
- **Errors declared in the schema.** You [declare each error](/docs/schema/errors) with your own code, message and HTTP status, and a method lists the ones it returns with `+ error`. The parser checks that list, but generated clients don't narrow errors by method yet. Connect has the [16 gRPC codes](https://connectrpc.com/docs/go/errors). Its error details are Protobuf messages that the client decodes at run time, and the schema does not say which errors a method returns.
- **Your own URLs.** A webrpc method can opt into a route such as `+ GET /pets/{id}`. Connect paths are fixed as `/package.Service/Method`. [Vanguard](https://github.com/connectrpc/vanguard-go) adds REST paths for Go servers, and is in alpha.
- **Streams you can read directly.** A webrpc output stream is NDJSON: one JSON message per line. On HTTP, Connect prefixes each stream message with a five-byte envelope, even for JSON. Its new WebSocket JSON mode uses text frames with a one-character marker, as [RFC 008](https://connectrpc.com/docs/governance/rfc/008-websocket-streaming/) describes.
- **Less server CPU for JSON.** In [our benchmarks](/#benchmarks), in the 2026-12-09 run, webrpc made the most requests per second in the browser, and used about a third less server CPU per request than Connect with JSON.
- **Many languages and platforms.** One readable schema generates servers and clients for many languages and platforms, from web and desktop to mobile and server.

Connect RPC is a family of libraries started by Buf, and a [CNCF Sandbox project](https://www.cncf.io/projects/connect-rpc/) since 2024. You write a Protobuf schema and generate code with Buf or `protoc` plugins. One Connect server speaks the Connect protocol, gRPC and gRPC-Web.

|                         | webrpc                                                                                                                            | Connect RPC                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Languages               | Servers: Go, TypeScript, JavaScript, Python, Rust. Clients: those plus Swift, Kotlin, Dart, C#                                    | Go and TypeScript: server and client. Swift, Kotlin (beta), Dart: client. Python (beta) and Rust (pre-1.0): server and client |
| Schema                  | RIDL or JSON                                                                                                                      | Protobuf                                                                                                                      |
| On the wire             | JSON over HTTP, `POST` by default                                                                                                 | JSON or binary Protobuf over HTTP. `POST`, with opt-in `GET` for methods without side effects. Also gRPC and gRPC-Web         |
| Browser calls           | Direct, with `fetch`                                                                                                              | Direct, with Connect for Web                                                                                                  |
| Web client dependencies | None, one generated file                                                                                                          | `@connectrpc/connect`, `@connectrpc/connect-web` and `@bufbuild/protobuf`                                                     |
| Streaming               | Server to client, as NDJSON over one HTTP response. Go, TypeScript, Python, Rust; C# client                                       | Server, client and bidirectional. In browsers, client and bidirectional streams run over WebSocket when the server opts in    |
| Typed errors            | Declared in the schema with code, message and HTTP status. Methods list theirs with `+ error`; clients don't narrow by method yet | 16 fixed gRPC codes, plus Protobuf details decoded at run time. Not declared per method                                       |
| Validation              | Types from the schema. No value rules such as min, max or format                                                                  | Types from Protobuf. Value rules with Protovalidate                                                                           |
| Schema changes          | Add optional fields freely. Renames break unless `+ json` keeps the old key. No breaking-change checker                           | Protobuf field numbers, plus `buf breaking` to catch breaking changes                                                         |
| REST routes             | Opt in per method, such as `+ GET /pets/{id}`. Go, TypeScript, Python, Rust; C# client                                            | Not in core. Vanguard maps `google.api.http` annotations, for Go only, in alpha                                               |
| OpenAPI                 | [`openapi` target](/docs/generators/openapi): OpenAPI 3.0.0 for the RPC paths                                                     | Not built in. A separate plugin, `protoc-gen-connect-openapi`, in the Connect org                                             |
| Custom codegen          | Go templates, local or Git                                                                                                        | Protobuf plugins                                                                                                              |
| Toolchain               | One binary                                                                                                                        | Buf CLI or `protoc`, plus plugins per language                                                                                |
| License and cost        | MIT, free, no account, runs offline                                                                                               | Apache-2.0, free. The Buf Schema Registry is optional and has paid plans                                                      |

Three limits on the webrpc side:

- **Caching.** webrpc uses `POST` by default, so HTTP caches skip a call unless its method has an explicit `GET` [route](/docs/schema/rest-routes). Connect has [opt-in `GET`](https://connectrpc.com/docs/go/get-requests-and-caching) for methods marked as free of side effects.
- **Routes and OpenAPI.** A route replaces the method's default `POST` path. The `openapi` target rejects a schema with a route today, so one schema gives you REST routes or an OpenAPI spec, not both.
- **Targets.** Streaming and routes are not in every generator. The JavaScript, Swift, Kotlin and Dart targets have neither today.

## Coming from Connect RPC

These are the differences you will notice. Each one is a fact about how the two tools work.

- **gRPC compatibility.** A Connect server also speaks gRPC and gRPC-Web, so gRPC clients and servers can talk to it. webrpc speaks JSON over HTTP only.
- **Streaming.** Connect has all four RPC kinds: unary, server streaming, client streaming and bidirectional. In browsers, client and bidirectional streams [run over WebSocket](https://connectrpc.com/docs/web/streaming/) since connect-go v2.2.0 and connect-es v2.4.0, both from December 2026, and the server has to opt in. webrpc streams go from server to client only.
- **Schema checks.** Protobuf field numbers keep a rename safe in binary, and [`buf breaking`](https://buf.build/docs/breaking/) flags breaking changes in CI. webrpc has no breaking-change checker. You can add optional fields freely, and a rename needs `+ json` to keep the old key.
- **GET.** A Connect method marked as free of side effects can [opt into `GET`](https://connectrpc.com/docs/go/get-requests-and-caching). webrpc uses `POST` by default, and a method can opt into an explicit `GET` [route](/docs/schema/rest-routes).
- **Binary Protobuf.** Connect can send binary Protobuf as well as JSON. webrpc sends JSON.
- **Validation.** Connect's own guides use Protovalidate for value rules in the schema. RIDL has types, but no rules such as min, max or format.

## See also

- [vs gRPC](/docs/compare/vs-grpc)
- [vs tRPC](/docs/compare/trpc)
- [vs Stainless](/docs/compare/stainless)

## Verified against

Checked 2026-12 against [webrpc v0.58.1](https://github.com/webrpc/webrpc/releases/tag/v0.58.1), connect-go v2.2.0 and connect-es v2.4.0. The Connect sources are its own docs and repos: [Introduction](https://connectrpc.com/docs/introduction), [Protocol](https://connectrpc.com/docs/protocol), [FAQ](https://connectrpc.com/docs/faq), [GET requests and caching](https://connectrpc.com/docs/go/get-requests-and-caching), [Web streaming](https://connectrpc.com/docs/web/streaming/), [RFC 008](https://connectrpc.com/docs/governance/rfc/008-websocket-streaming/), [Go errors](https://connectrpc.com/docs/go/errors), [Web errors](https://connectrpc.com/docs/web/errors), [Go getting started](https://connectrpc.com/docs/go/getting-started), [Generating code for the web](https://connectrpc.com/docs/web/generating-code), [vanguard-go](https://github.com/connectrpc/vanguard-go) and [protoc-gen-connect-openapi](https://github.com/connectrpc/protoc-gen-connect-openapi). Also [buf breaking](https://buf.build/docs/breaking/), [Buf pricing](https://buf.build/pricing), the [Protobuf JSON mapping](https://protobuf.dev/programming-guides/json/) and the [CNCF project page](https://www.cncf.io/projects/connect-rpc/).
