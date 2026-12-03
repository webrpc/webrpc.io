---
title: Coding agents
description: Let a coding agent write RIDL schemas and run webrpc-gen, using the webrpc RIDL skill.
---

A coding agent can write your schema and run the generator for you. The webrpc repo ships a skill that teaches agents RIDL and the `webrpc-gen` workflow.

## Install the skill

Run this in your project.

```sh title="terminal"
npx skills add webrpc/webrpc
```

The skill lives at [skills/webrpc-ridl-schema](https://github.com/webrpc/webrpc/tree/master/skills/webrpc-ridl-schema). Once installed, the agent can write and edit `.ridl` files and run `webrpc-gen`.

## What the skill teaches

- Edit `.ridl` sources. Never edit `*.gen.*` files. Run codegen again instead.
- Run [ridlfmt](/docs/tooling/ridlfmt) after each edit.
- Duplicate names ignore case. Import members must match the declared spelling. Schemas must not have circular imports.
- Prefer one request struct in and one response struct out. Do not mix that style with multi-argument methods.
- RPC methods are POST with JSON bodies. Do not design path or query parameters.

Common mistakes the skill warns about:

- Missing `webrpc = v1` in the header
- The deprecated `message` keyword. Use `struct`.
- Forgetting `?` on a nullable field
- Leaving out the HTTP status on an error that is not 400

## Files for agents

The webrpc repo has three files for agents.

- `skills/webrpc-ridl-schema/SKILL.md` is the skill above.
- `llms.txt` lists the core concepts and the terminology rules.
- `AGENTS.md` is for agents that change the webrpc repo itself. It lists the `make generate` and `make diff` rules.

## Terminology

Agents should use the same names as the docs.

- Write `webrpc` in lowercase, as one word.
- Write `RIDL` in uppercase. The file extension is `.ridl`.
- Write `webrpc-gen` and `ridlfmt` in lowercase.

## Next steps

- [webrpc-gen CLI](/docs/tooling/webrpc-gen-cli) lists the flags the agent will use.
- [Editor setup](/docs/tooling/editor-setup) sets up the same formatter for your editor.
