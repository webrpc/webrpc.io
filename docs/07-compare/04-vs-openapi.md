---
title: vs OpenAPI
description: webrpc generates JSON-over-HTTP APIs and can emit an OpenAPI spec for its RPC paths. OpenAPI describes HTTP APIs and their media types, and is native for REST routes.
---

OpenAPI describes an HTTP API in YAML or JSON: its paths, parameters and media types. It is a description format, not a wire format. webrpc describes an RPC API in RIDL or JSON and generates JSON over HTTP. Browsers call both kinds of API directly.

|                         | webrpc                                                     | OpenAPI                                     |
| ----------------------- | ---------------------------------------------------------- | ------------------------------------------- |
| Schema                  | RIDL or JSON                                               | YAML or JSON                                |
| On the wire             | JSON over HTTP                                             | Whatever media types the described API uses |
| Browser calls           | Direct, with `fetch`                                       | Direct                                      |
| Web client dependencies | None, one generated file                                   | Varies by generator                         |
| Streaming               | SSE-style, server to client over plain HTTP                | Limited                                     |
| Typed errors            | Declared in the schema; methods list theirs with `+ error` | Per response schema                         |
| REST routes             | Opt in per method, but not in the `openapi` output yet     | Native                                      |
| Custom codegen          | Go templates, local or Git                                 | Generator templates, varies by generator    |

## OpenAPI output

webrpc has an [`openapi` target](/docs/generators/openapi). It writes an OpenAPI 3.0.0 spec for the default RPC paths, `POST {basepath}{Service}/{Method}`.

The target rejects a schema that has a [REST route](/docs/schema/rest-routes). So one schema can't provide both REST routes and an OpenAPI spec today.

## Pick OpenAPI for

- REST routes as the main design
- Routes that a spec defines natively

## Pick webrpc for

- **Zero runtime dependencies**: the generated TypeScript and JavaScript clients use the platform’s `fetch` and their server handlers use `Request` and `Response`
- Errors declared per method
- SSE-style server-to-client streaming over plain HTTP

## See also

- [vs gRPC](/docs/compare/vs-grpc)
- [vs Stainless](/docs/compare/stainless)
- [vs hand-written](/docs/compare/vs-hand-written)
