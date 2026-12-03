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
  - ListPets(q?: ListPetsFilter) => (pets: []Pet)
```

- `Ping()` takes no input and returns nothing.
- `GetPet` takes one request struct and returns one response struct.
- `ListPets` takes named arguments and returns named outputs.

You can define more than one service in a file.

```ridl
service Admin
  - Version() => (version: Version)

service ExampleV2
  - Ping()
```

## Two ways to write a signature

Use the short form when a method has one request and one response struct.

```ridl
  - GetUser(GetUserRequest) => (GetUserResponse)
```

Use named arguments for everything else.

```ridl
  - FindUser(s: SearchFilter) => (name: string, user: User)
```

> [!TIP]
> Pick one form per method. Do not mix the short form and named arguments in the same signature.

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
  - Broadcast() => stream (resp: Notice)
```

## REST routes

Add `+ GET`, `+ POST` and other verbs with a path to serve a method over REST. See [REST routes](/docs/schema/rest-routes).

## Next steps

- Declare the types your methods use in [Structs and enums](/docs/schema/structs-and-enums).
- Declare the errors your methods throw in [Errors](/docs/schema/errors).
