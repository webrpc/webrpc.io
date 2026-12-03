---
title: Quick start
description: Generate a Go server and a TypeScript client from one schema, then run both. Takes about five minutes.
---

## Using a coding agent?

Give your agent [the webrpc skill](/docs/getting-started/agent-skill):

```sh title="terminal"
npx skills add webrpc/webrpc

# or let the agent read it from the installed binary
webrpc-gen -skill
```

Then tell it what to build:

```text title="prompt"
Use webrpc for this project's API. Follow the webrpc skill.
```

The agent writes the schema, runs `webrpc-gen` and does the steps below for you.

To do it by hand, keep reading.

## Before you start

- Install [webrpc-gen](/docs/getting-started/install).
- Have Go and Node.js with pnpm installed.

## 1. Write a schema

Save this as `hello-api.ridl`. It defines one method and one error.

```ridl title="hello-api.ridl"
webrpc = v1

name = hello-webrpc
version = v1.0.0
basepath = /

service Example
  - Ping() => (status: bool)

  # GetUser returns a user by ID.
  - GetUser(userID: uint64) => (user: User)

error 1000 UserNotFound "User not found" HTTP 400

struct User
  - ID: uint64
  - username: string
```

## 2. Generate the server

Generate the Go types and server interface into your server package.

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=golang -pkg=main -server -out=./server/hello_api.gen.go
```

## 3. Generate the client

Generate a TypeScript client for your web app.

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=typescript -client -out=./webapp/client.gen.ts
```

## 4. Implement the handlers

The generated server expects you to implement each method. Write the logic in your own file. Do not edit the `.gen.go` file.

## 5. Call it from the client

The generated client gives you a typed function for each method. Your editor completes the names and types.

> [!TIP]
> Re-run both commands after every schema change. The compiler shows what you need to update.

## Run the example

The [hello-webrpc example](/docs/getting-started/examples) has this setup ready to run.

```sh title="terminal"
make bootstrap    # install the web app's node modules
make run-server   # Go server at http://localhost:4242/
cd webapp && pnpm start   # web app at http://localhost:4444/
```

## Next steps

- [Tell your agent about webrpc](/docs/getting-started/agent-skill) so it can do this for you.
- [Read the examples](/docs/getting-started/examples) for more setups.
- [Look up the Go options](/docs/generators/go) for your server.
