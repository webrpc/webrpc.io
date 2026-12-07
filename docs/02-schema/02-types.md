---
title: Types
description: The types you can use in a RIDL schema, and how each one travels over the wire.
---

## Core types

Use these types for fields and arguments.

```ridl
struct Sample
  - flag: bool
  - count: uint32
  - delta: int64
  - ratio: float64
  - name: string
  - createdAt: timestamp
  - raw: byte
  - anything: any
  - nothing: null
```

- Integers: `uint8`, `uint16`, `uint32`, `uint64`, `int8`, `int16`, `int32`, `int64`.
- Floats: `float32`, `float64`.
- `byte` is an alias for `uint8`.
- `bool`, `string`, `any` and `null`.
- `timestamp` is a date and time. It travels as an ISO 8601 string, such as `2026-12-03T10:00:00.000Z`.
- `bigint` is an integer without a size limit. The Go target uses `big.Int`. It travels as a decimal string.

> [!NOTE]
> `file` is also a core type. It only works in method inputs and outputs. See [Files](/docs/schema/files).

## Lists

Lists are JSON arrays. Put `[]` in front of the item type.

```ridl
struct Lists
  - names: []string
  - matrix: [][]string
  - users: []User
```

## Maps

Maps are JSON objects. Write `map<key,value>`.

```ridl
struct Maps
  - meta: map<string,any>
  - counts: map<string,uint32>
  - nested: map<string,map<string,uint32>>
  - usersByID: map<string,User>
```

Map keys can be `string`, an integer type, or an enum. The parser also accepts an alias of an enum, but generated code is broken for it in several targets, so avoid it. Struct, list and map keys are rejected.

## Aliases

An alias gives a new name to an existing type. Use `type` and a colon.

```ridl title="ids.ridl"
type WebhookID: string
  + go.alias = typeid.UUID
  + go.type.import = github.com/example/typeid
```

The JSON still carries a string. Only the Go code uses the alias type.

> [!TIP]
> Aliases cannot wrap `file`.

## Next steps

- Build types from fields in [Structs and enums](/docs/schema/structs-and-enums).
- Use these types as arguments in [Services and methods](/docs/schema/services-and-methods).
