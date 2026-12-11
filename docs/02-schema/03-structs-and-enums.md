---
title: Structs and enums
description: Group fields into structs and list named values in enums. Mark fields optional with ?, and rename them per target with metadata.
---

## Structs

A struct is a JSON object. Each field is a line starting with `-`.

```ridl title="user.ridl"
# A user of the app.
#
# Shown in the account settings.
struct User
  - id: uint64
  - username: string
  - createdAt?: timestamp
```

Fields are required by default. Add `?` after the name to make a field optional.

> [!NOTE]
> A required field still has a value on the wire. An unset `uint64` is `0` and an unset `string` is `""`. Use `?` when a missing value must be different from the zero value.

## Field metadata

Add `+` lines under a field to change how it is named or generated.

```ridl
struct User
  - ID: uint64
    + json = id
    + go.field.name = ID
    + go.tag.db = id
  - role: string
    + json = -
```

- `+ json = name` renames the field on the wire.
- `+ json = -` drops the field from the JSON. Use it for server-only data.
- `+ go.field.name = Name` sets the Go field name.
- `+ go.tag.<name> = value` adds a Go struct tag, such as `db`.

To rename a wire field and keep Go’s `omitempty` option, declare both:

```ridl
struct Account
  - createdAt?: timestamp
    + go.tag.json = created_at,omitempty
    + json = created_at
```

The key before the first comma in `go.tag.json` must exactly match the wire name: the `+ json` value, or the field name when there is no rename. In either order, these lines generate the Go tag `json:"created_at,omitempty"`. The wire key comes from `json` and the options after the comma come from `go.tag.json`. An empty key such as `,omitempty` is a schema error. To preserve an existing Go wire key such as `CreatedAt`, use `+ json = CreatedAt` with `+ go.tag.json = CreatedAt,omitempty` and regenerate peers that used the old spelling. The same key rule applies to tags on method arguments in a JSON schema.

A bare `+ go.tag.json = -` omits a struct field from Go’s JSON. Use `+ json = -` to omit it across targets. Either omission keeps the field out of REST path and query parameters and multipart file parts. The parser rejects `-,omitempty` because Go treats its key as a literal dash.

Field names must stay unique within each struct after JSON naming metadata is applied. The check ignores case and skips omitted fields. For example, renaming `externalId` to `id` when the struct already has an `id` produces a schema error. Give the two fields distinct wire names before regenerating.

## Enums

An enum has a type and a list of named values.

```ridl title="kinds.ridl"
enum Kind: uint32
  - User
    + json = USER
  - Admin
    + json = ADMIN

enum Country: string
  - US = "United States"
  - CA = "Canada"
```

- The type after the colon is an integer type or `string`.
- Write `= value` to set the value of an item.
- `+ json = NAME` sets the name used on the wire. Only integer enums can use it.

## Empty structs

A struct with no fields is valid. Use it when a method takes or returns nothing.

```ridl
struct Empty
```

## Next steps

- Use structs and enums as method arguments in [Services and methods](/docs/schema/services-and-methods).
- Read the type list in [Types](/docs/schema/types).
