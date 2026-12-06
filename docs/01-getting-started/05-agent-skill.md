---
title: Agent skill
description: Point your coding agent at webrpc. webrpc-gen -skill prints a guide to webrpc for the installed version, from install to using the generated code.
---

A coding agent can design your schema, run `webrpc-gen` and wire up the generated code. webrpc ships a skill: a markdown guide that tells an agent how to do all of that.

## webrpc-gen -skill

`webrpc-gen -skill` prints the skill as markdown:

```sh title="terminal"
webrpc-gen -skill
```

The output always matches the installed version. It's the skill itself plus a reference generated from the binary: its version, every CLI flag, and each target's options with their defaults. An agent that can run commands needs nothing else.

## Install as an agent skill

For agents that support skills, install the skill into your project:

```sh title="terminal"
npx skills add webrpc/webrpc
```

The source is [skills/webrpc/SKILL.md](https://github.com/webrpc/webrpc/blob/master/skills/webrpc/SKILL.md) in the webrpc repo.

## As a URL

[webrpc.io/SKILL.md](https://webrpc.io/SKILL.md) serves the skill from the latest webrpc source. Use it for agents that can read the web but can't run commands.

## Tell your agent

If `webrpc-gen` is not installed yet, paste this into your agent:

```text title="prompt"
Use webrpc for this project's API.
Run `webrpc-gen -skill` and follow it.
If webrpc-gen is not installed, install it with
`curl -fsSL https://webrpc.io/install.sh | sh`,
or read https://webrpc.io/SKILL.md
```

The agent installs `webrpc-gen` if needed, reads the skill, and follows it.

## What the skill covers

- Installing `webrpc-gen` and `ridlfmt`
- The workflow: edit the `.ridl` schema, regenerate, never edit `*.gen.*` files
- Generating code for each target, and filtering services and methods
- Implementing a Go or Rust server, calling the TypeScript, Go and Rust clients, and handling errors
- RIDL: types, services, errors, annotations, REST routes, field metadata and custom templates
- Common mistakes, such as a missing `webrpc = v1` header or a missing `?` on a nullable field

## Files for agents

- [SKILL.md](https://webrpc.io/SKILL.md) is the skill above.
- [llms.txt](https://webrpc.io/llms.txt) lists the core concepts and the terminology rules.
- `AGENTS.md` in the webrpc repo is for agents that change webrpc itself. It lists the `make generate` and `make diff` rules.

## Terminology

Agents should use the same names as the docs.

- Write `webrpc` in lowercase, as one word.
- Write `RIDL` in uppercase. The file extension is `.ridl`.
- Write `webrpc-gen` and `ridlfmt` in lowercase.

## Next steps

- [Quick start](/docs/getting-started/quick-start) shows the same workflow by hand.
- [webrpc-gen CLI](/docs/tooling/webrpc-gen-cli) lists the flags the agent will use.
