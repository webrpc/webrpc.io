---
title: Introduction
description: webrpc turns one schema into typed servers and clients. Write the API once, run webrpc-gen, and implement the handlers.
---

## How it works

You describe your API in a schema. webrpc reads the schema and generates the types, the server interface and the client.

1. Write the API in a `.ridl` file.
2. Run `webrpc-gen` to generate code for each language.
3. Implement the handlers on your server. The client is already done.

```ridl title="hello-api.ridl"
webrpc = v1

name = hello-webrpc
version = v1.0.0
basepath = /v1

service Example
  - Ping() => (status: bool)

  # GetUser returns a user by ID.
  - GetUser(userID: uint64) => (user: User)

struct User
  - ID: uint64
  - username: string
  - createdAt?: timestamp
```

Running `webrpc-gen` on this file gives you typed `User` and `Example` code in your target language.

## What you get

- Strongly typed request and response types.
- A typed server interface with one method per RPC.
- A complete client to call the server from your app.

## Why webrpc

- **No client code to write.** The client comes from the schema.
- **Plain HTTP and JSON.** A webrpc server is an HTTP server. Browsers, proxies and `curl` all work.
- **Zero dependencies in the browser.** The TypeScript or JavaScript client is one generated file that calls the browser's own `fetch`. There is no runtime library, no Protobuf and no proxy. Drop it into your web app and call it.
- **One binary.** `webrpc-gen` is the only tool you install.

> [!NOTE]
> The schema is the source of truth. Change the schema, regenerate, then fix the code the compiler flags.

## Next steps

- [Install webrpc-gen](/docs/getting-started/install).
- [Follow the quick start](/docs/getting-started/quick-start) to generate a server and a client.
- [Browse the examples](/docs/getting-started/examples).
- [Pick a generator](/docs/generators/go) for your language.
- Compare webrpc with [tRPC](/docs/compare/vs-trpc), [Connect RPC](/docs/compare/vs-connectrpc) and [Stainless](/docs/compare/vs-stainless).
