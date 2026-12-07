---
title: RIDL overview
description: RIDL is the schema language for webrpc. Describe your structs, enums, services and errors in one file, then generate your server and clients from it.
---

## A first schema

A RIDL file starts with a header. Then it lists services, structs, enums and errors.

```ridl title="example.ridl"
webrpc = v1

name = your-app
version = v1.0.0
basepath = /v1

service ExampleService
  - Ping()
  - GetUser(GetUserRequest) => (GetUserResponse)
  - ListUsers(ListUsersRequest) => (ListUsersResponse)

struct User
  - id: uint64
  - username: string
  - createdAt?: timestamp

struct GetUserRequest
  - userID: uint64

struct GetUserResponse
  - user: User

struct ListUsersRequest
  - page?: uint32
  - name?: string

struct ListUsersResponse
  - page: uint32
  - users: []User

error 1000 RateLimited  "too many requests" HTTP 429
error 1001 DatabaseDown "service outage"    HTTP 503
```

> [!NOTE]
> `version` and `basepath` are required when a schema defines services.

## Succinct methods

Each method takes one request struct and returns one response struct. This is the recommended form.

- To evolve an API, add an optional field to the request or response struct.
- The method signature stays the same, so generated clients and servers keep compiling.
- Old clients keep talking to new servers, and new clients to old servers.
- The JSON payload stays backward and forward compatible.

## Header lines

Every schema starts with `webrpc = v1`. The other header lines describe your app.

- `webrpc = v1` sets the schema format version.
- `name` is the name of your app.
- `version` is the version of your schema.
- `basepath` is the prefix for every route, required when a schema defines services. Use `/v1` for new services; `/rpc` keeps the paths `webrpc-gen` used by default before, and `/` or any other prefix also works. Put `basepath` in the root file passed to `webrpc-gen`, including when its services come from imports; imported files may omit it or repeat the same value.
- `pathcase` sets the case of the first letter of the service and method names in default RPC paths. It is optional. See [Path casing](#path-casing).

## Path casing

A method without a [REST route](/docs/schema/rest-routes) is served at `POST {basepath}{Service}/{Method}`. By default, both names appear in the path as you wrote them. Add `pathcase` to the header to change the case of their first letter.

```ridl
basepath = /v1
pathcase = camelCase

service Users
  - GetUser(GetUserRequest) => (GetUserResponse)
```

| `pathcase`          | Method `GetUser`    | Method `getUser`    |
| ------------------- | ------------------- | ------------------- |
| `literal` (default) | `/v1/Users/GetUser` | `/v1/Users/getUser` |
| `camelCase`         | `/v1/users/getUser` | `/v1/users/getUser` |
| `PascalCase`        | `/v1/Users/GetUser` | `/v1/Users/GetUser` |

- The value ignores case, so `camelcase` also works. Any other value is a schema error.
- Only the first letter changes. `GetURL` becomes `getURL`.
- Only the default RPC path changes. REST routes are served as written, and the names in generated code stay as declared.
- Two methods that end up on the same path are a schema error. So is a route that matches a default path.
- Put `pathcase` in the root file. An imported file may omit it or repeat the same value.
- `pathcase` needs webrpc-gen v0.57.0 or newer.

> [!TIP]
> A service name starts with an ASCII uppercase letter, `A` to `Z`. To update an older schema with `service users`, rename it to `service Users`, then keep the old URLs:
>
> - If every old service and method name started in lowercase, as in `/rpc/users/getUser`, add `pathcase = camelCase`. It applies to every service and method in the schema.
> - Otherwise leave `pathcase` out. Where every target you generate supports [REST routes](/docs/schema/rest-routes#limits), add a route at each old path: for the old path `/rpc/users/GetUser`, add `+ POST /users/GetUser` under the method. Stream and file methods cannot have routes. For those, or for other targets, rewrite the old URL to the new one on your server or proxy, or move clients to the new path.

## Comments

Use `#` for comments. Comments above a struct, enum, service or method become its docs in the generated code.

```ridl
# A user of the app.
struct User
  - id: uint64 # unique across all tenants
```

## Generate code

Run `webrpc-gen` with a target language. Pick the flags for the code you need.

```sh title="terminal"
webrpc-gen -schema=example.ridl -target=golang -pkg=service -server -client -out=./service/proto.gen.go
webrpc-gen -schema=example.ridl -target=typescript -client -out=./web/client.ts
```

## Targets

| Target                | Server | Client |
| --------------------- | ------ | ------ |
| `golang`              | yes    | yes    |
| `typescript`          | yes    | yes    |
| `javascript`          | yes    | yes    |
| `python`              | yes    | yes    |
| `rust`                | yes    | yes    |
| `openapi` (spec only) | no     | no     |
| `kotlin`              | no     | yes    |
| `dart`                | no     | yes    |
| `swift`               | no     | yes    |
| `csharp`              | no     | yes    |

## Inline arguments

RIDL also accepts named arguments and return values inline, without request and response structs.

```ridl
service ExampleService
  - GetUserByID(userID: uint64) => (user: User)
```

This form fits small, short-lived APIs. Adding or renaming an argument changes the generated method signature, which breaks every caller.

Use succinct methods for larger projects. They handle payload (attribute) compatibility much better over long periods of time. Never mix both forms in one method.

## Next steps

- Learn the building blocks in [Types](/docs/schema/types).
- Group fields into [Structs and enums](/docs/schema/structs-and-enums).
- Declare calls in [Services and methods](/docs/schema/services-and-methods).
- Declare [Errors](/docs/schema/errors) that clients can match on.
- Split a large API across files with [Imports](/docs/schema/imports).
