---
title: Install
description: Install webrpc-gen with Homebrew, Go, or a release binary. Check the version to confirm it works.
---

## Homebrew

```sh title="terminal"
brew install webrpc/tap/webrpc-gen
```

## Go

Install the binary with `go install`:

```sh title="terminal"
go install -ldflags="-s -w -X github.com/webrpc/webrpc.VERSION=vX.Y.Z" github.com/webrpc/webrpc/cmd/webrpc-gen@vX.Y.Z
```

In a Go project, pin the tool in `go.mod` with `go get -tool`:

```sh title="terminal"
go get -tool github.com/webrpc/webrpc/cmd/webrpc-gen@vX.Y.Z
```

## Release binaries

Download a binary for macOS, Linux or Windows from the [releases page](https://github.com/webrpc/webrpc/releases).

Docker also works. See the releases page for the current image.

## Build from source

You need Go 1.25 or newer.

```sh title="terminal"
make build
make test
make install
```

## Check the install

```sh title="terminal"
webrpc-gen -version
```

If the command prints `webrpc-gen` and a version, you are ready. Next, [run the quick start](/docs/getting-started/quick-start).
