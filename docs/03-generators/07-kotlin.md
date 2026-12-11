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

## Response decoding errors

If a successful response cannot be deserialized, catch the generated `WebRpcError`. Its `error` is `WebrpcBadResponse`, its `code` is `-5`, and its `causeString` contains the decoder’s diagnostic. If a failed HTTP response has a malformed error body or an object without a code, such as `{"msg":"Gateway"}`, the client also reports `WebrpcBadResponse`. In that case `causeString` contains an excerpt of the body. Both cases preserve the HTTP response status and use the [200-character excerpt rule](/docs/schema/errors#response-excerpts-in-client-errors).

When migrating, catch `WebRpcError` for result decoding failures and check `err.errorKind == ErrorKind.WEBRPC_BAD_RESPONSE`. This also replaces checks for `ErrorKind.UNKNOWN` or code `-999` on malformed error bodies.

## Next steps

- [Read the Swift generator](/docs/generators/swift) for another client-only target.
- [See the generator list](/docs/getting-started/introduction) for all targets.
