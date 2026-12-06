---
title: Kotlin
description: Generate a Kotlin client that uses coroutines and kotlinx.serialization. Client only for now.
---

## Overview

The `kotlin` target generates a client. It uses Kotlin coroutines and kotlinx.serialization. The target does not generate a server yet.

## Generate a client

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=kotlin -client -out=./client/Client.gen.kt
```

## Next steps

- [Read the Swift generator](/docs/generators/swift) for another client-only target.
- [See the generator list](/docs/getting-started/introduction) for all targets.
