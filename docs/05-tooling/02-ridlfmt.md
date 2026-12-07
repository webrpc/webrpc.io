---
title: ridlfmt
description: Format RIDL files with ridlfmt, a gofmt-style formatter for webrpc schemas.
---

`ridlfmt` formats `.ridl` files. It works like `gofmt`, so you use the same flags.

## Install

Install it with Go.

```sh title="terminal"
go install github.com/webrpc/ridlfmt@latest
```

## Usage

```sh title="terminal"
ridlfmt [flags] [path...]
```

| Flag | Use                                                   |
| ---- | ----------------------------------------------------- |
| `-h` | Show help                                             |
| `-s` | Sort errors by code                                   |
| `-w` | Write the result to the source file instead of stdout |

Print the formatted file without changing it.

```sh title="terminal"
ridlfmt example.ridl
```

Format the file in place, and sort its errors by code.

```sh title="terminal"
ridlfmt -s -w example.ridl
```

## REST routes

A method can declare REST routes with `+ VERB /path` lines. `basepath` sets the shared prefix. Routes use absolute paths.

```ridl title="intents.ridl"
basepath = /v1

service Intents
  - CommitIntent(CommitIntentRequest) => (CommitIntentResponse)
      + POST /intents/{intentId}
      + POST /Intents/CommitIntent     # backward-compatible with pre-REST API route.
```

`ridlfmt` normalizes each route line to four spaces of indent, followed by the `+` line. It keeps the routes in the order you wrote them.

## Header lines

`ridlfmt` formats each header line as `key = value` and keeps the value as written.

> [!NOTE]
> An older `ridlfmt` stops with `unknown section` on a schema that sets `pathcase`. Install the latest version to format it.

## Editor setup

To format on save in VS Code or Neovim, see [Editor setup](/docs/tooling/editor-setup).

## Next steps

- [webrpc-gen CLI](/docs/tooling/webrpc-gen-cli) generates code from the formatted schema.
- [Editor setup](/docs/tooling/editor-setup) connects `ridlfmt` to your editor.
