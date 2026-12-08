---
title: Editor setup
description: Set up RIDL syntax highlighting, language support, and formatting in VS Code and Neovim.
---

Set up your editor to read `.ridl` files, show errors, and format on save.

## VS Code

1. Install the RIDL extension.

```sh title="terminal"
code --install-extension webrpc-io.ridl-vscode
```

You can also search for **RIDL** in the Extensions view.

2. Open a `.ridl` file. The extension starts [ridl-lsp](/docs/tooling/ridl-lsp) for you.

If you already have `ridl-lsp`, the extension uses it. Otherwise, run `RIDL: Install Language Server` from the Command Palette.

## Format with ridlfmt in VS Code

Install [ridlfmt](/docs/tooling/ridlfmt). Then install the **Custom Local Formatters** extension, and add this to `settings.json`.

```json title="settings.json"
"customLocalFormatters.formatters": [
    {
        "command": "ridlfmt -s",
        "languages": ["ridl"]
    }
]
```

The `-s` flag sorts errors by code.

Right-click a `.ridl` file and choose **Format Document**. To format on save, add this setting. It applies to all files, not only RIDL.

```json title="settings.json"
"editor.formatOnSave": true
```

> [!TIP]
> If you see `ridlfmt: command not found` in the logs, copy the binary to a folder on the shell path. Open **Developer: Show logs** and choose **Extension Host** to find the log.

```sh title="terminal"
sudo cp $(go env GOPATH)/bin/ridlfmt /usr/local/bin/
```

## Neovim

Tell Neovim which files are RIDL.

```lua title="init.lua"
vim.cmd('autocmd BufRead,BufNewFile *.ridl set filetype=ridl')
```

Register `ridlfmt` as a formatter with [none-ls](https://github.com/nvimtools/none-ls.nvim).

```lua title="init.lua"
local ridl_formatter = {
    name = "ridlfmt",
    filetypes = { "ridl" },
    method = null_ls.methods.FORMATTING,
    generator = null_ls.formatter({
        command = "ridlfmt",
        args = { "-s" },
        to_stdin = true,
        from_stderr = true,
    }),
}
```

Add the source to your none-ls setup the same way you add the built-in formatters.

## Next steps

- [ridl-lsp](/docs/tooling/ridl-lsp) lists the language features and settings.
- [Agent skill](/docs/getting-started/agent-skill) shows how coding agents use webrpc.
