---
title: 'C#'
description: Generate a C# client for C# 8 and .NET Standard 2.0, including Unity. Client only for now.
---

## Overview

The `csharp` target generates a client for C# 8 with .NET Standard 2.0. It works in Unity too. The target does not generate a server yet.

## Generate a client

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=csharp -client -out=./Client.gen.cs
```

## Next steps

- [Read the Kotlin generator](/docs/generators/kotlin) for another client-only target.
- [See the generator list](/docs/getting-started/introduction) for all targets.
