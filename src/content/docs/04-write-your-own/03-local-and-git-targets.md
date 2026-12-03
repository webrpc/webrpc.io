---
title: Local and Git targets
description: Point -target at a folder of templates or a Git repo. Pin a tag so every machine gets the same output.
---

The `-target` flag picks the templates. You can use a built-in target, a local folder, or a Git repo.

## Built-in targets

Built-in targets use a name, such as `golang` or `typescript`.

```sh title="terminal"
webrpc-gen -schema=api.ridl -target=golang -out=./api.gen.go
```

Two targets print the schema instead of generating code. Use `json` for the schema as JSON, and `debug` for the schema plus the template variables.

## Local folder

Pass a folder path to use templates on disk. Relative paths work.

```sh title="terminal"
webrpc-gen -schema=api.ridl -target=./my-templates -out=./api.gen.go
```

If the folder is a Git repo with tags, the generated header shows the version from `git describe --tags`. For example, `directory@v0.7.0-3-g1a2b3c4`. Otherwise the version is `unknown`.

## Git repo

Pass a Git import path to fetch templates from a repo. Only `*.go.tmpl` files are fetched.

```sh title="terminal"
webrpc-gen -schema=api.ridl -target=github.com/username/gen-mytemplate -out=./api.gen.go
```

Add `@tag` to pin a version.

```sh title="terminal"
webrpc-gen -schema=api.ridl -target=github.com/webrpc/gen-golang@v0.36.0 -out=./api.gen.go
```

> [!NOTE]
> Pin a tag so every machine and CI run gets the same templates, and the same output.

## Caching

`webrpc-gen` caches remote templates in your OS temp directory.

- The cache refreshes after one hour.
- If the refresh fails, `webrpc-gen` uses the cached copy.
- `-refreshCache` fetches the templates now.

```sh title="terminal"
webrpc-gen -schema=api.ridl -target=github.com/username/gen-mytemplate -refreshCache -out=./api.gen.go
```

## Next steps

- [Template basics](/docs/write-your-own/template-basics) shows how to write the templates.
- [Interop tests](/docs/write-your-own/interop-tests) checks the output against the reference schema.
