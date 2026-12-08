---
title: ridl-lsp
description: ridl-lsp is the language server behind RIDL support in VS Code and other LSP editors.
---

`ridl-lsp` is the language server for `.ridl` files. It gives your editor code intelligence for RIDL schemas.

## Features

The VS Code extension uses `ridl-lsp` for these features:

- Go to definition and go to type definition
- Find references and rename
- Hover information
- Code lens and document links

The extension adds syntax highlighting on its own. See [Editor setup](/docs/tooling/editor-setup).

## Install in VS Code

The extension can install `ridl-lsp` for you. Open the Command Palette and run one of these commands.

- `RIDL: Install Language Server` installs it with Homebrew or `go install`. Install either one first.
- `RIDL: Update Language Server` updates the binary with the tool that installed it.
- `RIDL: Restart Language Server` restarts the server.

## Which binary runs

The extension uses the first `ridl-lsp` it finds, in this order:

1. The `ridl.languageServer.path` setting, if set
2. The first `ridl-lsp` on your `PATH`, such as a Homebrew install
3. `$GOPATH/bin/ridl-lsp`

If it finds none, it can prompt you to install one.

## Settings

| Setting                               | Use                                                    |
| ------------------------------------- | ------------------------------------------------------ |
| `ridl.languageServer.path`            | Absolute path to a `ridl-lsp` binary to use instead    |
| `ridl.languageServer.importPath`      | Go import path used to install or update the server    |
| `ridl.languageServer.promptToInstall` | Prompt to install the server when you open a RIDL file |
| `ridl.languageServer.trace.server`    | Trace level for the language client                    |

> [!NOTE]
> TODO: Add the standalone install command, the default `importPath`, and setup for other editors. No `ridl-lsp` source is available to confirm them.

## Next steps

- [Editor setup](/docs/tooling/editor-setup) covers the VS Code extension and the Neovim formatter.
- [ridlfmt](/docs/tooling/ridlfmt) formats the same files.
