---
title: Install
description: Install webrpc-gen with Homebrew, the install script, Nix, Go, or a release binary. Check the version to confirm it works.
---

## Homebrew

```sh title="terminal"
brew install webrpc/tap/webrpc-gen
```

## Install script

On macOS and Linux, the install script downloads the release binary for your OS and CPU, checks it against the release checksums, and installs it:

```sh title="terminal"
curl -fsSL https://webrpc.io/install.sh | sh
```

It installs to `/usr/local/bin` when that directory is writable, otherwise to `~/.local/bin`. Two environment variables change that:

- `WEBRPC_VERSION` installs a given release, such as `v0.51.0`. The default is the latest release.
- `WEBRPC_INSTALL_DIR` sets the directory.

```sh title="terminal"
curl -fsSL https://webrpc.io/install.sh | WEBRPC_VERSION=vX.Y.Z WEBRPC_INSTALL_DIR=~/bin sh
```

The script never runs `sudo`. To install into a directory only root can write, pipe it to `sudo sh`. To read it first, open [scripts/install.sh](https://github.com/webrpc/webrpc/blob/master/scripts/install.sh).

## Nix

The webrpc repository is a Nix flake. Install `webrpc-gen` into your profile:

```sh title="terminal"
nix profile install github:webrpc/webrpc
```

Or run it once without installing. Add a tag to pin a release:

```sh title="terminal"
nix run github:webrpc/webrpc/vX.Y.Z -- -version
```

In your own flake, add `github:webrpc/webrpc` as an input and use `packages.<system>.default`. The package also includes `webrpc-test`.

## Go

Install the binary with `go install`:

```sh title="terminal"
CGO_ENABLED=0 go install -ldflags="-s -w -X github.com/webrpc/webrpc.VERSION=vX.Y.Z" github.com/webrpc/webrpc/cmd/webrpc-gen@vX.Y.Z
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
