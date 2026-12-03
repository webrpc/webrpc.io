---
title: TypeScript
description: Generate a typed TypeScript client for your web app, or a server, with the typescript target.
---

## Overview

The `typescript` target generates TypeScript for ES2022 or newer. It makes a client for web apps and a server for Node.js.

## Generate a client

Use `-client` to generate the client for your web app:

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=typescript -client -out=./webapp/client.gen.ts
```

## Generate a server

Use `-server` to generate the server interface for Node.js:

```sh title="terminal"
webrpc-gen -schema=service.ridl -target=typescript -server -out=./server/server.gen.ts
```

## Use it

The generated file has a typed function for each method in your schema. Import it into your app and call the methods. Your editor shows the names and types.

## Example

The [hello-webrpc](/docs/getting-started/examples) example has a TypeScript web app that uses this client. The [node-ts](/docs/getting-started/examples) example has a Node.js server.

## Next steps

- [Follow the quick start](/docs/getting-started/quick-start) to generate a client.
- [Read the JavaScript generator](/docs/generators/javascript) for plain JavaScript.
