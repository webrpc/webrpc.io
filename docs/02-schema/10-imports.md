---
title: Imports
description: Split a large schema across files with import. Imports merge into one schema, so every file can use names from the others.
---

## Import a whole file

Use `import` with a path to pull in everything from another file. Paths are relative to the importing file. Quotes are optional.

```ridl title="types.ridl"
webrpc = v1
name = types
version = v0.1

import
  - structs.ridl

enum TypeA: uint32
  - FOO = 1
  - BAR = 2
```

The same import can be written on one line.

```ridl
import structs.ridl
```

## Import named members

List the names you need under the import. Only those names come in.

```ridl
import ../model/ids.ridl
  - OrgID
  - UserID
```

## How imports combine

- Imports merge into one flat schema. Names from every file share one namespace.
- Type, service, field and error names ignore case when checked for duplicates.
- Import member names must match the declared spelling.
- Circular imports are an error. File A cannot import B while B imports A.
- `basepath` and `pathcase` come from the root file. An imported file may omit them or repeat the same value.

> [!TIP]
> Keep an import in a codegen root only when you need its types in the generated package. An import that no name uses can still pull types into the output.

## A layout for a larger project

Put one root file per generated package. Split the rest by model and service.

```text
schema/
  main.ridl          # Go codegen root: imports errors.ridl and every app/*.ridl
  errors.ridl        # all errors in one place
  app/<app>.ridl     # per-app TypeScript codegen roots
  service/<app>/     # one service block per domain
  model/             # shared structs, typed ids, enums
```

Run the Go target on `main.ridl` for one package. Run the TypeScript target on each `app/*.ridl` file, so each web app sees only its own surface.

## Next steps

- Keep your error codes in one file, as in [Errors](/docs/schema/errors).
- Learn the header lines in [RIDL overview](/docs/schema/ridl-overview).
