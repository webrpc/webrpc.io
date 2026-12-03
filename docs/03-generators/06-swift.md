---
title: Swift
description: Generate a Swift client for Swift 5.9 or newer. Client only for now.
---

## Overview

The `swift` target generates a client for Swift 5.9 or newer. The target does not generate a server yet.

## Generate a client

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=swift -client -out=./Sources/Client.gen.swift
```

## Next steps

- [Read the Dart generator](/docs/generators/dart) for another client-only target.
- [See the generator list](/docs/getting-started/introduction) for all targets.
