---
title: JavaScript
description: Generate JavaScript (ES6) code for a client or a server with the javascript target.
---

## Overview

The `javascript` target generates JavaScript for ES6. It makes both a client and a server.

Like the TypeScript client, the generated client has no imports and needs no packages. It uses the browser's own `fetch`.

## Generate

Generate a client for a web app:

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=javascript -client -out=./webapp/client.gen.js
```

Generate a server:

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=javascript -server -out=./server/server.gen.js
```

## Next steps

- [Read the TypeScript generator](/docs/generators/typescript) if you can use types.
- [Follow the quick start](/docs/getting-started/quick-start) for the full setup.
