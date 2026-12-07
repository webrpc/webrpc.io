---
title: Template functions
description: Functions your templates can call. Go text/template and sprig v3 come built in, and webrpc-gen adds helpers for schema types.
---

Your templates can call three kinds of functions: Go built-ins, sprig v3 functions, and `webrpc-gen` helpers.

## Go built-ins

Use these for logic and printing. They come from Go's `text/template`.

| Function                 | Use                                           |
| ------------------------ | --------------------------------------------- |
| `and`, `or`, `not`       | Boolean logic                                 |
| `len`, `index`, `slice`  | Work with lists and maps                      |
| `printf "%v" ARGS...`    | Format a string                               |
| `urlquery`, `js`, `html` | Escape a value for a URL, JavaScript, or HTML |

See the [text/template functions](https://pkg.go.dev/text/template#hdr-Functions) for the full list.

## sprig v3

Every [sprig v3](https://masterminds.github.io/sprig/) function works. The exceptions are the names `webrpc-gen` overrides, listed below.

## webrpc-gen helpers

### Versions and output

| Function                        | Use                                          |
| ------------------------------- | -------------------------------------------- |
| `minVersion VERSION MIN`        | Return `true` if a version is at least `MIN` |
| `stderrPrint ARGS...`           | Print to the `webrpc-gen` stderr             |
| `stderrPrintf "format" ARGS...` | Print a formatted message to stderr          |
| `exit CODE`                     | Stop rendering. Use it for fatal errors      |
| `dump VAR`                      | Print a variable for debugging               |
| `hasField OBJ FIELD`            | Return `true` if the object has the field    |

```go
{{- if not (minVersion .WebrpcGenVersion "v0.7.0") -}}
  {{- exit 1 -}}
{{- end -}}
```

### Schema types

| Function             | Use                                                |
| -------------------- | -------------------------------------------------- |
| `isCoreType .Type`   | `true` for core types such as `string` or `uint32` |
| `isStructType .Type` | `true` for structs                                 |
| `isEnumType .Type`   | `true` for enums                                   |
| `isMapType .Type`    | `true` for `map<K,V>`                              |
| `isListType .Type`   | `true` for lists, `[]T`                            |
| `mapKeyType .Type`   | Key type of a map                                  |
| `mapValueType .Type` | Value type of a map                                |
| `listElemType .Type` | Element type of a list                             |

> [!NOTE]
> `isBasicType` still works, but it is deprecated. Use `isCoreType`.

### Paths

| Function                 | Use                                                          |
| ------------------------ | ------------------------------------------------------------ |
| `MethodRPCPath METHOD`   | Default RPC path of a method, `{basepath}{Service}/{Method}` |
| `ServiceRPCName SERVICE` | Service name as it appears in that path                      |
| `MethodRPCName METHOD`   | Method name as it appears in that path                       |

All three apply the schema's [`pathcase`](/docs/schema/ridl-overview#path-casing).

> [!NOTE]
> Build default paths with these helpers. A template that joins `.BasePath`, the service name and the method name itself ignores `pathcase`.

### Dictionaries

Dictionaries pass several values into a sub-template.

| Function              | Use                             |
| --------------------- | ------------------------------- |
| `dict KEY VALUE...`   | Create a dictionary             |
| `get $dict KEY`       | Read a value                    |
| `set $dict KEY VALUE` | Write a value                   |
| `exists $dict KEY`    | Return `true` if the key exists |

```go
{{- $opts := dict -}}
{{- set $opts "pkg" (default .Opts.pkg "proto") -}}
```

### Strings

| Function                                   | Use                                       |
| ------------------------------------------ | ----------------------------------------- |
| `join ARRAY SEP`                           | Join a list into a string                 |
| `split SEP STRING`                         | Split a string into a list                |
| `hasPrefix STRING PREFIX`                  | `true` if the string starts with `PREFIX` |
| `hasSuffix STRING SUFFIX`                  | `true` if the string ends with `SUFFIX`   |
| `trimPrefix STRING PREFIX`                 | Remove a prefix                           |
| `trimSuffix STRING SUFFIX`                 | Remove a suffix                           |
| `toLower`, `toUpper`                       | Change case                               |
| `firstLetterToLower`, `firstLetterToUpper` | Change the first letter                   |
| `camelCase`, `pascalCase`                  | Convert to `camelCase` or `PascalCase`    |
| `snakeCase`, `kebabCase`                   | Convert to `snake_case` or `kebab-case`   |

In v0.58.0 and later, `camelCase`, `pascalCase`, `snakeCase` and `kebabCase` share one acronym-aware splitter: `HTTPStatusV2` becomes `httpStatusV2` / `HttpStatusV2` / `http_status_v2` / `http-status-v2`, `URLs` becomes `urls` / `Urls`, and `userIDs` becomes `userIds` / `user_ids`.

### Lists and defaults

| Function                    | Use                                             |
| --------------------------- | ----------------------------------------------- |
| `array ELEMENTS...`         | Create a string list                            |
| `append ARRAY ELEMENTS...`  | Add elements to a string list                   |
| `first ARRAY`, `last ARRAY` | Get the first or last element                   |
| `lastIndex ARRAY`           | Get the index of the last element               |
| `sort ARRAY`                | Return a sorted copy, ascending                 |
| `coalesce VALUES...`        | Return the first non-empty value                |
| `default VALUE DEFAULT`     | Return `DEFAULT` when `VALUE` is empty          |
| `in FIRST VALUES...`        | `true` if a value matches `FIRST`               |
| `ternary BOOL FIRST SECOND` | Return `FIRST` if `BOOL` is true, else `SECOND` |

```go
{{- set $opts "server" (ternary (in .Opts.server "" "true") true false) -}}
```

> [!TIP]
> The [generator docs](https://github.com/webrpc/webrpc/tree/master/gen#webrpc-gen-functions) list the `webrpc-gen` version that added each function.

## Next steps

- [Template basics](/docs/write-your-own/template-basics) shows how to use these functions in a generator.
- [Local and Git targets](/docs/write-your-own/local-and-git-targets) shows how to load your templates.
