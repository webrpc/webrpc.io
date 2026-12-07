---
title: Interop tests
description: Check your generated client and server against the reference TestApi schema, using the webrpc-test binary.
---

Every webrpc generator implements the reference `TestApi` schema. Then it runs client and server interop tests with the `webrpc-test` binary.

The reference schema lives at [tests/schema/test.ridl](https://github.com/webrpc/webrpc/blob/master/tests/schema/test.ridl). Print it with `webrpc-test`.

```sh title="terminal"
webrpc-test -printRIDL
```

## Run both sides

Test your generated server with the `-client` suite. Test your generated client with the `-server` suite.

Start the test server, wait for it, then run the client suite.

```sh title="terminal"
webrpc-test -server -port=9988 -timeout=1m &
webrpc-test -waitForServer -url=http://localhost:9988 -timeout=1m
webrpc-test -client -url=http://localhost:9988
```

The server exits after `-timeout`.

## Flags

| Flag                       | Default                 | What it does                                                                                                                         |
| -------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `-server`                  |                         | Run the test server                                                                                                                  |
| `-client`                  |                         | Run the client tests                                                                                                                 |
| `-port`                    | `9988`                  | Server port, with `-server`                                                                                                          |
| `-timeout`                 | `1m`                    | Server lifetime, or wait limit with `-waitForServer`                                                                                 |
| `-url`                     | `http://localhost:9988` | Server URL, with `-client` or `-waitForServer`                                                                                       |
| `-waitForServer`           |                         | Wait until the server is ready                                                                                                       |
| `-rest`                    |                         | Use the REST suite, `TestApiRest`, with `-server` or `-client`                                                                       |
| `-stream`                  |                         | Use the streaming suite (`Stream` in `tests/schema/stream.ridl`), with `-server`, `-client`, or `-waitForServer` (v0.58.0 and later) |
| `-skip`                    |                         | Comma-separated case names to skip                                                                                                   |
| `-printRIDL`, `-printJSON` |                         | Print the reference schema                                                                                                           |

## Skip cases

Use `-skip` to leave out a case. Quote names that contain parentheses.

```sh title="terminal"
webrpc-test -client -skip=files
webrpc-test -client -rest -skip="PatchItem(nil)"
```

`files` skips the file cases in the RPC suite. Other names skip a single case in the REST suite.

## REST suite

Add `-rest` to run the REST routes suite instead of the RPC suite.

```sh title="terminal"
webrpc-test -server -rest -port=9988 -timeout=1m &
webrpc-test -client -rest -url=http://localhost:9988
```

## Streaming suite

In v0.58.0 and later, add `-stream` to run the streaming suite (`Stream` in [tests/schema/stream.ridl](https://github.com/webrpc/webrpc/blob/master/tests/schema/stream.ridl)) instead of the RPC suite. It works with `-server`, `-client`, and `-waitForServer`.

```sh title="terminal"
webrpc-test -server -stream -port=9988 -timeout=1m &
webrpc-test -waitForServer -stream -url=http://localhost:9988 -timeout=1m
webrpc-test -client -stream -url=http://localhost:9988
```

## Run the repo's suites

The webrpc repo runs its own interop suites. Use these when you change a generator in the repo.

- `make test-go` runs the Go tests, including `TestInteroperability` and `TestRESTInteroperability`.
- `make test-interoperability` runs the `webrpc-test` binaries against each other.
- `make test-interop` runs the TypeScript, JavaScript, and C# suites. It needs Node and the .NET SDK.
- `make -C tests/interop-rust test` runs the Rust suite. It tests the Rust server with `webrpc-test -client`, including `-rest`, and the Rust client against the Go test server. It needs cargo.
- `make -C tests/interop-python test` runs the Python suite. It tests the Python server with `webrpc-test -client`, including `-rest`, and the Python client against the Go test server. It needs Python 3.13+ and `tests/interop-python/requirements-dev.txt`.

> [!NOTE]
> The Python generator does not support the file methods. Its suite in `tests/interop-python` uses a copy of the schema without them.

## Next steps

- [Template basics](/docs/write-your-own/template-basics) covers the template structure.
- [Local and Git targets](/docs/write-your-own/local-and-git-targets) shows how to load your templates.
