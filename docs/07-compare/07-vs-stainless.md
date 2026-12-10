---
title: vs Stainless
description: Stainless generates client SDKs from an OpenAPI spec as a hosted product. webrpc is an open-source toolchain that generates servers, clients and an OpenAPI spec from one schema.
---

Stainless generates client SDKs from an OpenAPI spec, as a hosted product. webrpc starts from a RIDL or JSON schema and generates the server, the clients and the OpenAPI spec. It is open source, in production since 2019, and runs on your machine and in CI.

The two start from different places. Stainless takes an OpenAPI spec for an API that already exists and produces SDKs for its users. It does not generate the server.

|             | webrpc                                     | Stainless                           |
| ----------- | ------------------------------------------ | ----------------------------------- |
| Runs        | Locally and in CI, one binary              | Hosted product                      |
| Input       | RIDL or JSON schema                        | OpenAPI spec                        |
| Generates   | Typed servers, typed clients, OpenAPI spec | Client SDKs                         |
| On the wire | JSON over HTTP                             | Whatever the API in the spec speaks |

## Pick webrpc when

- You are designing the API and want the server and every client from one schema, so they never disagree.
- You want a codegen step you own: one binary, no account, and [a pinned generator version](/docs/write-your-own/local-and-git-targets) for identical output.
- You need an OpenAPI spec for other tools. The [`openapi` target](/docs/generators/openapi) writes it from the same schema.

## Pick Stainless when

- The API already exists as REST routes described in OpenAPI, and you only need SDKs for its users.
- You want SDK generation as a hosted product rather than a tool you run.

## See also

- [vs OpenAPI](/docs/compare/vs-openapi)
- [vs tRPC](/docs/compare/vs-trpc)
- [vs Connect RPC](/docs/compare/vs-connectrpc)
