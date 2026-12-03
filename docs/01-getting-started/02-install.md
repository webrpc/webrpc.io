---
title: Install
description: Install webrpc-gen with Homebrew, the install script, Nix, Go, Docker, or a release binary. Check the version to confirm it works.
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

It installs the latest release to `/usr/local/bin` when that directory is writable, otherwise to `~/.local/bin`. Two environment variables change that:

- `WEBRPC_INSTALL_DIR` sets the directory, for example `WEBRPC_INSTALL_DIR=~/bin`.
- `WEBRPC_VERSION` installs an older release by its tag from the [releases page](https://github.com/webrpc/webrpc/releases).

Set them on `sh`, after the pipe: `curl -fsSL https://webrpc.io/install.sh | WEBRPC_INSTALL_DIR=~/bin sh`.

The script never runs `sudo`. To install into a directory only root can write, pipe it to `sudo sh`. To read it first, open [scripts/install.sh](https://github.com/webrpc/webrpc/blob/master/scripts/install.sh).

## Nix

The webrpc repository is a Nix flake. Install `webrpc-gen` into your profile:

```sh title="terminal"
nix profile install github:webrpc/webrpc
```

Or run it once without installing:

```sh title="terminal"
nix run github:webrpc/webrpc -- -version
```

These build the latest commit on `master`. `nix profile upgrade` picks up newer ones. To pin a release, add its tag to the flake reference, as in `github:webrpc/webrpc/v0.52.0`. Tags from v0.52.0 on include the flake.

In your own flake, add `github:webrpc/webrpc` as an input and use `packages.<system>.default`. The package also includes `webrpc-test`.

## Go

Install the latest release with `go install`:

```sh title="terminal"
go install github.com/webrpc/webrpc/cmd/webrpc-gen@latest
```

In a Go project, add it as a tool in `go.mod` and run it with `go tool webrpc-gen`:

```sh title="terminal"
go get -tool github.com/webrpc/webrpc/cmd/webrpc-gen@latest
```

`go.mod` then pins that version, so everyone on the project generates with the same one.

## Docker

The `ghcr.io/webrpc/webrpc-gen` image runs `webrpc-gen` without installing anything. Mount your project and pass the usual flags:

```sh title="terminal"
docker run --rm -v "$PWD:/src" -w /src ghcr.io/webrpc/webrpc-gen -schema=api.ridl -target=golang -out=api.gen.go
```

`latest` is the newest release. Each release is also tagged by version, as listed on the [releases page](https://github.com/webrpc/webrpc/releases).

## Release binaries

Download a binary for macOS, Linux or Windows from the [releases page](https://github.com/webrpc/webrpc/releases).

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
