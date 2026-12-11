---
title: Services and methods
description: Declare services and their methods. A method takes inputs, returns outputs, and can list the errors it throws.
---

## A service

A service is a group of methods. Each method is a line starting with `-`.

```ridl title="example.ridl"
service PetStore
  - Ping()
  - GetPet(GetPetRequest) => (GetPetResponse)
  - ListPets(ListPetsRequest) => (ListPetsResponse)
```

- `Ping()` takes no input and returns nothing.
- `GetPet` and `ListPets` each take one request struct and return one response struct.

You can define more than one service in a file.

```ridl
service Admin
  - Version() => (VersionResponse)

service ExampleV2
  - Ping()
```

### Method names in web clients

The TypeScript and JavaScript clients reserve `Fetch`, `Url`, `Hostname`, `Path` and `Constructor` because their generated method names would collide with client members. A collision fails client generation. For example, renaming `Files.Fetch` to `Files.FetchFile` changes the default RPC URL from `/rpc/Files/Fetch` to `/rpc/Files/FetchFile` with `basepath = /rpc` and literal path casing. Update callers and servers together. For a unary method that supports [REST routes](/docs/schema/rest-routes#several-routes), you can explicitly declare both POST paths to keep the old URL working.

## Succinct signatures

Write every method with one request struct and one response struct. This is the recommended form.

```ridl
  - GetUser(GetUserRequest) => (GetUserResponse)
```

- To evolve a method, add an optional field to its request or response struct.
- The method signature stays the same, so generated clients and servers keep compiling.
- Old clients keep talking to new servers, and new clients to old servers.
- The JSON payload stays backward and forward compatible.

## Errors per method

List the errors a method can return with `+ error` lines under it. Names must match a declared error. See [Errors](/docs/schema/errors).

```ridl
  - GetPet(GetPetRequest) => (GetPetResponse)
    + error PetNotFound
```

## Annotations

Add `+ @name` lines under a method to tag it. See [Annotations](/docs/schema/annotations).

```ridl
  - GetUser(GetUserRequest) => (GetUserResponse)
    + @deprecated = "Use GetUserV2 instead."
```

## Streaming methods

Put `stream` after `=>` to stream the results. See [Streaming](/docs/schema/streaming).

```ridl
  - Broadcast(BroadcastRequest) => stream (Notice)
```

## REST routes

Add `+ GET`, `+ POST` and other verbs with a path to serve a method over REST. See [REST routes](/docs/schema/rest-routes).

## Inline arguments

RIDL also accepts named arguments and return values inline, without request and response structs.

```ridl
  - FindUser(s: SearchFilter) => (name: string, user: User)
```

This form fits small, short-lived APIs. Adding or renaming an argument changes the generated method signature, which breaks every caller.

Use succinct signatures for larger projects. They handle payload (attribute) compatibility much better over long periods of time. Never mix both forms in one method.

## Next steps

- Declare the types your methods use in [Structs and enums](/docs/schema/structs-and-enums).
- Declare the errors your methods throw in [Errors](/docs/schema/errors).
