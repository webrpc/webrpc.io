---
title: Alternative to Stainless
navTitle: vs Stainless
description: Anthropic acquired Stainless, and its hosted SDK generator is winding down. webrpc is an open-source toolchain you own, with typed servers and clients from one schema. It fits when you own the server, and it does not read OpenAPI.
---

Anthropic announced on 2026-05-18 that it had [acquired Stainless](https://www.anthropic.com/news/anthropic-acquires-stainless). On the same day, [Stainless said](https://www.stainless.com/blog/stainless-is-joining-anthropic/) it would wind down "all hosted Stainless products, including our SDK generator", and that "new signups, projects, and SDKs will not be available". Customers keep what they generated: "you own the SDKs you've generated to date, and have full rights to modify and extend them however you wish."

webrpc is a better home for the next version of your API and its SDKs, with **zero dependencies** in the browser:

- **An open-source toolchain you own.** `webrpc-gen` is MIT licensed, one binary, needs no account and runs offline. There is no hosted service that can be shut down.
- **Servers and clients, not just SDKs.** Both come from one schema. Generating them from the same schema revision keeps client and handler signatures aligned. Deployed versions and any hand-written adapter still need testing.
- **Many languages and platforms.** webrpc generates SDKs for many languages and platforms, from web and desktop to mobile and server, all from a single schema. Not every target supports REST routes yet; see the limits below.
- **Zero dependencies.** The generated TypeScript or JavaScript client is the complete client: one file with no imports, and no runtime package to install. Outside the browser, with the default JSON settings, Go and Python use only the standard library, Swift uses only Foundation, and C# needs no package on .NET 6 or later. Rust, Kotlin and Dart use a few common libraries, such as serde, kotlinx.serialization and `http`.
- **Built-in errors, plus your own.** webrpc has a fixed set of [built-in protocol errors](/docs/schema/errors#built-in-errors). On top of them you declare your app's errors in the schema, each with its own code, message and HTTP status. Errors are typed by what went wrong, not only by HTTP status.
- **Your own templates.** A generator is a [Go template](/docs/write-your-own/template-basics), loaded from a folder or a pinned Git tag, so your SDKs can follow your house style.
- **A pinned generator.** The built-in generators ship inside the binary, so one version gives the same output on every machine.

webrpc fits if you own the server: describe the API in RIDL, keep your URLs with REST routes, and generate the server and the SDKs from it. It does not read OpenAPI.

So moving to webrpc is a migration, not a drop-in swap. Stainless read an OpenAPI spec and wrote client SDKs from it. The server did not have to exist yet, and Stainless did not generate it. webrpc starts from its own schema and writes both sides. If you can't change the server and need SDKs from an OpenAPI spec, pick a generator that reads OpenAPI.

|                         | webrpc                                                                                                                                                                                    | Stainless, before the wind-down                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Languages               | Servers: Go, TypeScript, JavaScript, Python, Rust. Clients: those plus Swift, Kotlin, Dart, C#                                                                                            | Client SDKs only: TypeScript, Python, Go, Java, Kotlin, Ruby, C#, PHP        |
| Schema                  | RIDL or JSON                                                                                                                                                                              | An OpenAPI spec plus a `stainless.yml` config                                |
| On the wire             | JSON over HTTP, `POST` by default                                                                                                                                                         | Whatever the API in the spec speaks                                          |
| Browser calls           | Direct, with `fetch`                                                                                                                                                                      | Direct, the TypeScript SDK used `fetch`                                      |
| Web client dependencies | None, one generated file                                                                                                                                                                  | None by default, shipped as an npm package                                   |
| Streaming               | SSE-style, server to client over plain HTTP: one long-lived response with JSON messages and optional keep-alive pings. Go, TypeScript, Python, Rust; C# client                            | Server-sent events in the SDKs                                               |
| Typed errors            | Built-in protocol errors, plus your own app errors declared in the schema with code, message and HTTP status. Methods list theirs with `+ error`; clients don't narrow by method yet      | Classes for common 4xx statuses, one shared 5xx class and a generic fallback |
| Validation              | Generated servers check the request's JSON types from the schema (the JavaScript server checks only the top-level shape today). Value rules go in your handler, with Zod or any validator | Typed models from the spec, such as Pydantic in Python                       |
| Schema changes          | Add optional fields freely. Renames break unless `+ json` keeps the old key. No breaking-change checker                                                                                   | Preview builds and breaking-change detection on spec changes                 |
| REST routes             | Opt in per method, such as `+ GET /pets/{id}`. Go, TypeScript, Python, Rust; C# client                                                                                                    | Native. It followed the routes in your spec                                  |
| OpenAPI                 | [`openapi` target](/docs/generators/openapi): OpenAPI 3.0.0 for the RPC paths                                                                                                             | It was the input                                                             |
| Other outputs           | None built in                                                                                                                                                                             | CLI, MCP server, Terraform provider, docs site                               |
| Custom codegen          | Go templates, local or Git                                                                                                                                                                | A config file, plus hand edits kept by a managed merge                       |
| Toolchain               | One binary                                                                                                                                                                                | A hosted service that needed an account                                      |
| License and cost        | MIT, free, no account, runs offline                                                                                                                                                       | Proprietary and hosted. You owned the generated SDKs                         |

## Who needs to act

- **You call an API through an SDK that Stainless generated.** You don't need to do anything. The released package keeps working, and its publisher owns the code.
- **You published SDKs with Stainless.** Your released SDKs keep working too. You need a new way to build the next version. With webrpc you move one endpoint at a time, and the old SDK keeps serving the rest.

## What you move

webrpc reads RIDL or its own JSON schema. It has no OpenAPI import, so you translate the spec:

- Each operation becomes a method with a [REST route](/docs/schema/rest-routes). The route keeps your verb and path, and sets the success code. Path parameters bind to request fields. `GET` and `DELETE` send the other fields as query parameters, and body verbs such as `POST` send them in the JSON body. A legacy call that mixes the two, such as `POST /users?notify=true`, is not reproduced. Keep an adapter for it, or change the server. Body verbs also repeat the path-bound fields in the JSON body. Test that the legacy server accepts them, or keep an adapter.
- Each schema object becomes a [struct or enum](/docs/schema/structs-and-enums).
- Each error becomes an [`error` line](/docs/schema/errors) with your own code, message and HTTP status.

You can do this by hand, or hand it to a coding agent. `webrpc-gen -skill` prints a guide to RIDL that the [agent can follow](/docs/getting-started/agent-skill).

## One working call

This schema describes one endpoint of an API that already exists:

```ridl title="users.ridl"
webrpc = v1

name = users
version = v1.0.0
basepath = /v1

struct Lookup
  - id: uint64

struct User
  - id: uint64
  - name: string

service Users
  - GetUser(Lookup) => (User)
    + GET /users/{id}
```

Generate the TypeScript client and call the server you already run:

```sh title="terminal"
webrpc-gen -schema=users.ridl -target=typescript -client -out=./users.gen.ts
```

```ts title="client.ts"
import { Users } from './users.gen';

const api = new Users('https://api.example.com', fetch);
const user = await api.getUser({ id: 42 });
// GET https://api.example.com/v1/users/42
```

The client reads the response body as a bare `User`, such as `{"id": 42, "name": "Ada"}`. A hand-written server that answers this way needs no change for this call.

Two things to check on that server:

- **Errors.** For a non-2xx response with a JSON object body, the TypeScript client picks the error class by its numeric `code`:
  - A code that matches a declared error gives that error's class. The client does not check the rest of the body.
  - An unknown numeric code gives the base `WebrpcError`.
  - A JSON object with no numeric code, or with code `0`, gives `WebrpcEndpointError`.

  A body that is not JSON, such as an HTML 502 from a gateway, gives `WebrpcBadResponseError`. An error object sent with HTTP 200 is decoded as a success.

  Return the full [webrpc error JSON](/docs/schema/errors#on-the-wire) from the server, or map legacy errors in an adapter. Check that your API's own numeric `code` values don't collide with the codes you declare, and test non-JSON gateway responses too.

- **CORS.** The client sends a `Webrpc` header with every call, and `Content-Type: application/json` with every body. Either one makes a browser call from another origin preflight, so the server must answer `OPTIONS` and allow the origin, `Content-Type` and the `Webrpc` header. A bodyless `GET` from a client generated with `-webrpcHeader=false`, with no other custom headers, is a simple request with no preflight. It still needs `Access-Control-Allow-Origin`. A same-origin proxy avoids CORS entirely.

## Keep the public SDK separate

Your users call the SDK you published. They don't call webrpc. Keep that surface stable while you swap what is underneath.

- Put the generated client behind a facade. Your package keeps its class and method names, and calls the webrpc client inside. Or ship the webrpc client as a new major version.
- Run the old SDK's test fixtures against the new one before each release. The same calls should send the same requests and return the same results.

## Cut over when

- Every endpoint your SDK covers has a RIDL method with the same verb and path, and its parameters travel where the old API expects them: in the path, the query string or the JSON body.
- The old SDK's fixtures pass against the new client.
- Your server returns webrpc error JSON, or your adapter maps each error.
- You have replaced what the Stainless SDK did for you. See the list below.

The limits today:

- A method with a route can't stream and can't use the `file` type.
- Routes work in the Go, TypeScript, Python and Rust targets, and in the C# client. The JavaScript, Kotlin, Swift and Dart targets reject a schema with a route.
- The `openapi` target also rejects a schema with a route. You can't feed an OpenAPI docs tool from a routed schema yet.
- There is no Java, Ruby or PHP target.

## What Stainless provided

Stainless did more than write client code. These are the things its SDKs and platform gave you:

- **Retries.** Its SDKs retried failed calls twice by default, with exponential backoff.
- **Pagination.** List methods came with auto-paginating iterators.
- **Streaming.** The SDKs read server-sent events.
- **A CLI, MCP servers and a Terraform provider**, generated from the same spec.
- **A docs platform**, with an API reference that knew your SDKs.
- **Java, Ruby and PHP SDKs**, next to TypeScript, Python, Go, Kotlin and C#.
- **Hand edits that survived regeneration**, through a managed merge.

webrpc has no built-in retries, pagination, CLI, MCP, Terraform or docs output, and no Java, Ruby or PHP target. Its streaming is SSE-style, with JSON lines in place of `text/event-stream`, and a method with a REST route can't stream. The next section says what that means for you.

## What you build yourself

webrpc clients are thin. You add:

- Retries with backoff. The TypeScript client takes any `fetch`, and the Python client takes a `Transport`, so a wrapper can retry.
- Pagination helpers.
- Idempotency keys. Retry a write only when the service implements idempotency, and send the same key on every attempt.
- Packaging and publishing. `webrpc-gen` writes one source file per target. The npm or PyPI package around it, and its release process, are yours.
- Reference docs.
- A CLI and an MCP server.

## See also

- [vs tRPC](/docs/compare/trpc)
- [vs Connect RPC](/docs/compare/connectrpc)
- [vs OpenAPI](/docs/compare/vs-openapi)

## Verified against

Checked 2026-12 against [webrpc v0.58.1](https://github.com/webrpc/webrpc/releases/tag/v0.58.1). The Stainless sources are its own posts and the SDKs it generated: [Stainless is joining Anthropic](https://www.stainless.com/blog/stainless-is-joining-anthropic/), [Anthropic acquires Stainless](https://www.anthropic.com/news/anthropic-acquires-stainless), the [launch post](https://www.stainless.com/blog/announcing-the-stainless-sdk-generator/), the [2025 recap](https://www.stainless.com/blog/stainless-in-2025-building-the-api-platform-we-always-wanted/), [Build vs buy](https://www.stainless.com/blog/build-vs-buy-sdks/), the [preview builds post](https://www.stainless.com/blog/ship-api-changes-without-breaking-sdks-preview-builds-show-you-exactly-what-will-happen/), the [custom code changelog](https://www.stainless.com/changelog/semantic-custom-code-conflict-resolution/), the [CLI](https://www.stainless.com/blog/stainless-cli-generator-your-api-now-with---help/), [MCP](https://www.stainless.com/blog/generate-mcp-servers-from-openapi-specs/), [Terraform](https://www.stainless.com/changelog/terraform-provider-general-availability/) and [docs](https://www.stainless.com/blog/stainless-docs-public-beta/) announcements, and the READMEs of [cloudflare-typescript](https://github.com/cloudflare/cloudflare-typescript), [openai-python](https://github.com/openai/openai-python) and the archived [upload-openapi-spec-action](https://github.com/stainless-api/upload-openapi-spec-action).
