---
title: REST routes
description: Serve a method over REST with a verb and a path. Path params, query strings and status codes follow the route you declare.
---

## Add a route

Add a `+ VERB /path` line under a method. The route is served at `{basepath}{path}`.

```ridl title="petstore.ridl"
basepath = /v1

service PetStore
  - GetPet(GetPetRequest) => (GetPetResponse)
    + GET /pets/{id}
    + error PetNotFound
  - ListPets(ListPetsRequest) => (ListPetsResponse)
    + GET /pets
  - CreatePet(CreatePetRequest) => (CreatePetResponse)
    + POST /pets
    + success 201
  - AdoptPet(AdoptPetRequest) => (AdoptPetResponse)
    + POST /pets/{id}/adopt
```

The allowed verbs are `GET`, `POST`, `PUT`, `PATCH`, `DELETE` and `QUERY`.

```sh title="terminal"
curl https://api.example.com/v1/pets/42
curl 'https://api.example.com/v1/pets?status=available'
curl -i -X POST https://api.example.com/v1/pets \
    -H 'Content-Type: application/json' -d '{"name": "Rex"}'
```

## Path parameters

A `{name}` in the path binds to a request field with the same name. The field must be required and a scalar.

Scalars are booleans, numbers, strings, timestamps, enums and, in v0.58.0 and later, `bigint`. A `bigint` route field must be `bigint` itself (aliases of `bigint` are rejected) and is written in decimal, as an optional `-` and digits, such as `-42`. Any other form, such as `0x1f` or `+5`, gets a 400.

```ridl
  - GetPet(GetPetRequest) => (GetPetResponse)
    + GET /pets/{id}
```

## Query and body

Where the other fields go depends on the verb.

- `GET` and `DELETE` read the other fields from the query string.
- `POST`, `PUT`, `PATCH` and `QUERY` read them from the JSON body.

On a `GET` or `DELETE`, a field must be a scalar or a list of scalars. The TypeScript and JavaScript servers bind the first value of a repeated scalar query key and every value for a list. They round `float32` parameters to single precision. A GET route also answers HEAD, with an empty body even on error. A matching path with an unsupported verb gets HTTP 405 and an `Allow` header.

## Success codes

Use `+ success` to list the status codes a method can return. Codes must be 2xx.

```ridl
  - CreatePet(CreatePetRequest) => (CreatePetResponse)
    + POST /pets
    + success 201
```

- The first code is the default.
- Write several codes with `|`, such as `+ success 200|204`.
- Use `204` or `205` only when the method returns nothing.
- Without a `+ success` line, the default is `200`.

## Several routes

A method can have more than one route. The first route is the one clients call. The others still work as aliases for old URLs.

```ridl
  - GetUser(GetUserRequest) => (GetUserResponse)
    + GET /users/{id}
    + POST /Users/GetUser
```

> [!NOTE]
> A route replaces the default RPC path, `POST {basepath}{Service}/{Method}`. List the old path as a route to keep it working.
>
> [`pathcase`](/docs/schema/ridl-overview#path-casing) changes default RPC paths only. Routes are served as written, so spell an old path exactly as it was served: with `pathcase = camelCase` that is `+ POST /users/getUser`, not `+ POST /Users/GetUser`.

## Errors on routes

Typed errors keep the HTTP status you declared for them. See [Errors](/docs/schema/errors).

## Limits

- Stream methods are POST-only. They cannot have a route. See [Streaming](/docs/schema/streaming).
- Methods with a `file` type cannot have a route. See [Files](/docs/schema/files).
- If a succinct method has a request argument, use the struct type directly. A scalar, list, map or alias (including an alias of a struct) causes a schema error. For example, wrap a bare ID in a request struct with an `id` field to bind `/users/{id}`.
- Go, TypeScript, JavaScript, Rust and Python support routes.
- C# generates client calls for routes.
- Kotlin, Dart, Swift and OpenAPI reject schemas with routes.

## Next steps

- Declare the method in [Services and methods](/docs/schema/services-and-methods).
- Tag methods with [Annotations](/docs/schema/annotations).
