---
title: Python
description: Generate Python 3.11 dataclasses, an httpx client and a WSGI server with the python target.
---

## Overview

The `python` target generates Python 3.11 or newer code. It uses dataclasses for types and httpx for the client. It also makes a WSGI server.

## Generate a client

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=python -client -out=./client/hello_api.py
```

## Generate a server

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=python -server -out=./server/hello_api.py
```

## Next steps

- [Read the Go generator](/docs/generators/go) for a Go server.
- [Follow the quick start](/docs/getting-started/quick-start) for the full setup.
