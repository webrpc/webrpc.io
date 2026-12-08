---
title: webrpc-gen CLI
description: Flags, targets, and options for the webrpc-gen command.
---

`webrpc-gen` reads a schema and writes code for one target.

```sh title="terminal"
webrpc-gen -schema=example.ridl -target=golang -pkg=main -server -client -out=./example.gen.go
```

## Required flags

| Flag      | Use                                                                        |
| --------- | -------------------------------------------------------------------------- |
| `-schema` | Input schema, a `.ridl` or `.json` file                                    |
| `-target` | Generator. A built-in name, a Git repo, a local folder, `json`, or `debug` |

See [Local and Git targets](/docs/write-your-own/local-and-git-targets) for the target formats.

## Output flags

| Flag      | Default | Use                                           |
| --------- | ------- | --------------------------------------------- |
| `-out`    | stdout  | Output file. Missing folders are created      |
| `-fmt`    | `true`  | Format the generated code                     |
| `-silent` | `false` | Skip the summary printed after writing a file |

## Schema flags

| Flag             | Default | Use                    |
| ---------------- | ------- | ---------------------- |
| `-schemaVersion` |         | Set the schema version |

If `-schemaVersion` is not set, `webrpc-gen` reads the `WEBRPC_SCHEMA_VERSION` environment variable.

> [!NOTE]
> A RIDL schema with services and no `basepath` fails with:
>
> `schema error: basepath is required when a schema defines services. Add 'basepath = /v1' (recommended for new services), or 'basepath = /rpc' to keep the paths that webrpc-gen used by default before, or any other prefix you prefer.`
>
> A JSON schema gets the same message with JSON syntax (`Add "basepath": "/v1" (recommended for new services), or "basepath": "/rpc"`).

## Filter services and methods

| Flag               | Use                                                                       |
| ------------------ | ------------------------------------------------------------------------- |
| `-service`         | Generate only these services. Separate names with commas. Empty means all |
| `-methodTreeShake` | With `-service`, drop types that only the omitted services use            |
| `-ignore`          | Skip methods that have these annotations                                  |
| `-match`           | Generate only methods that have these annotations                         |

Use `-ignore` and `-match` one at a time, not together.

```sh title="terminal"
webrpc-gen -schema=pets.ridl -target=golang -service=PetStore -out=./pets.gen.go
webrpc-gen -schema=pets.ridl -target=golang -ignore=@internal -out=./pets.gen.go
```

Add an annotation to a method in the schema.

```ridl title="pets.ridl"
service PetStore
  - AdoptPet(AdoptPetRequest) => (AdoptPetResponse)
    + @internal
```

Write `@name` to match an annotation. Write `@name:value` to match one value.

## Cache flag

| Flag            | Use                                                    |
| --------------- | ------------------------------------------------------ |
| `-refreshCache` | Fetch remote templates now, instead of using the cache |

## Version

Print the `webrpc-gen` version and exit.

```sh title="terminal"
webrpc-gen -version
```

## Help

Run `-h` with a target to see the usage and the options that target accepts.

```sh title="terminal"
webrpc-gen -schema=example.ridl -target=golang -h
```

## Target options

Any flag that `webrpc-gen` does not know goes to the template. The template reads it from `.Opts`. For example, `-pkg` and `-server` are options of the `golang` target.

```sh title="terminal"
webrpc-gen -schema=example.ridl -target=golang -pkg=api -server -out=./api.gen.go
```

## Next steps

- [ridlfmt](/docs/tooling/ridlfmt) formats the schema before you generate.
- [Template basics](/docs/write-your-own/template-basics) explains how options reach a template.
