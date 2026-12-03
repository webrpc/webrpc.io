---
title: Dart
description: Generate a Dart client for Dart 3.1 or newer. Client only for now.
---

## Overview

The `dart` target generates a client for Dart 3.1 or newer. The target does not generate a server yet.

## Generate a client

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=dart -client -out=./lib/client.gen.dart
```

## Next steps

- [Read the Kotlin generator](/docs/generators/kotlin) for another client-only target.
- [See the generator list](/docs/getting-started/introduction) for all targets.
