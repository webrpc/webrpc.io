---
title: vs OpenAPI
description: webrpc and OpenAPI both speak JSON over HTTP. OpenAPI is native for REST routes. webrpc can also emit an OpenAPI spec.
---

OpenAPI describes a REST API in YAML or JSON. webrpc describes an RPC API in RIDL or JSON. Both produce JSON over HTTP, and browsers call both directly.

|                         | webrpc                             | OpenAPI                                  |
| ----------------------- | ---------------------------------- | ---------------------------------------- |
| Schema                  | RIDL or JSON                       | YAML or JSON                             |
| On the wire             | JSON over HTTP                     | JSON over HTTP                           |
| Browser calls           | Direct, with `fetch`               | Direct                                   |
| Web client dependencies | None, one generated file           | Varies by generator                      |
| Streaming               | Server to client, over plain HTTP  | Limited                                  |
| Typed errors            | Declared per schema and per method | Per response schema                      |
| REST routes             | Opt in per method                  | Native                                   |
| Custom codegen          | Go templates, local or Git         | Generator templates, varies by generator |

## OpenAPI output

webrpc has an `openapi` target. It writes an OpenAPI spec from your schema.

## Pick OpenAPI for

- REST routes as the main design
- Routes that a spec defines natively

## Pick webrpc for

- **Zero dependencies in the browser**: the web client is one generated file, with no HTTP client library to install
- Errors declared per method
- Server to client streaming over plain HTTP

## See also

- [vs gRPC](/docs/compare/vs-grpc)
- [Alternative to Stainless](/docs/compare/stainless)
- [vs hand-written](/docs/compare/vs-hand-written)
