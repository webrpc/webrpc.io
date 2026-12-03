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
  - Status() => (status: bool)
  - GetUserByID(userID: uint64) => (user: User)
  - ListUsers(q?: UsersQueryFilter) => (page: uint32, users: []User)

struct User
  - id: uint64
  - username: string
  - createdAt?: timestamp

struct UsersQueryFilter
  - page?: uint32
  - name?: string

error 1000 RateLimited  "too many requests" HTTP 429
error 1001 DatabaseDown "service outage"    HTTP 503
```

> [!NOTE]
> `basepath` defaults to `/rpc/` when you define services. `version` is required when you define services.

## Header lines

Every schema starts with `webrpc = v1`. The other header lines describe your app.

- `webrpc = v1` sets the schema format version.
- `name` is the name of your app.
- `version` is the version of your schema.
- `basepath` is the prefix for every route, such as `/v1`.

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
| `openapi` (spec only) | no     | no     |
| `kotlin`              | no     | yes    |
| `dart`                | no     | yes    |
| `swift`               | no     | yes    |
| `csharp`              | no     | yes    |

## Next steps

- Learn the building blocks in [Types](/docs/schema/types).
- Group fields into [Structs and enums](/docs/schema/structs-and-enums).
- Declare calls in [Services and methods](/docs/schema/services-and-methods).
- Declare [Errors](/docs/schema/errors) that clients can match on.
- Split a large API across files with [Imports](/docs/schema/imports).
