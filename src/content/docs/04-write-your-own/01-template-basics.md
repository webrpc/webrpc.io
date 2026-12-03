---
title: Template basics
description: Write a webrpc generator as Go templates. Start with a main template, read the schema, and print code.
---

A webrpc generator is a set of Go templates. `webrpc-gen` renders them with your schema. Your templates decide what code gets written.

The engine is Go's [text/template](https://pkg.go.dev/text/template). Hugo and Helm use it too.

## Start with a main template

Every generator needs a `*.go.tmpl` file with a template called `main`. `webrpc-gen` starts there.

```go title="main.go.tmpl"
{{- define "main" -}}

{{/* Your generator code */}}

{{- end -}}
```

## Check versions

Stop early when the schema or `webrpc-gen` is too old for your templates.

```go title="main.go.tmpl"
{{- if ne .WebrpcVersion "v1" -}}
  {{- stderrPrintf "%s generator error: unsupported webrpc protocol version %s\n" .WebrpcTarget .WebrpcVersion -}}
  {{- exit 1 -}}
{{- end -}}

{{- if not (minVersion .WebrpcGenVersion "v0.7.0") -}}
  {{- stderrPrintf "%s generator error: unsupported webrpc-gen version %s, please update\n" .WebrpcTarget .WebrpcGenVersion -}}
  {{- exit 1 -}}
{{- end -}}
```

## Read options

Users pass options as `-name=value`. Your template reads them from `.Opts`. Give each option a default.

```go title="main.go.tmpl"
{{- $opts := dict -}}
{{- set $opts "pkg" (default .Opts.pkg "proto") -}}
{{- set $opts "server" (ternary (in .Opts.server "" "true") true false) -}}
```

A flag with no value, such as `-server`, counts as on.

```sh title="terminal"
webrpc-gen -schema=api.ridl -target=./my-templates -pkg=api -server -out=./api.gen.go
```

Reject options your template does not know:

```go title="main.go.tmpl"
{{- range $k, $v := .Opts }}
  {{- if not (exists $opts $k) -}}
    {{- stderrPrintf "-%v=%q is not supported target option\n\nUsage:\n" $k $v -}}
    {{- template "help" $opts -}}
    {{- exit 1 -}}
  {{- end -}}
{{- end -}}
```

> [!TIP]
> Add a `help` template, like the one in [gen-golang](https://github.com/webrpc/gen-golang), so `-h` lists your options.

## Read the schema

Templates read the schema through variables such as `.Services`, `.Types`, and `.Errors`. Loop over them with `range`.

```go title="main.go.tmpl"
{{- range $_, $service := .Services -}}
  {{- range $_, $method := .Methods -}}
    method {{$service.Name}}.{{.Name}}()
  {{- end -}}
{{- end -}}
```

| Variable          | Holds                              |
| ----------------- | ---------------------------------- |
| `{{.SchemaName}}` | The schema name                    |
| `{{.Types}}`      | Every type, with its fields        |
| `{{.Services}}`   | Every service, with its methods    |
| `{{.Errors}}`     | Every error declared in the schema |

The [full variable list](https://github.com/webrpc/webrpc/tree/master/gen#schema-variables) is in the generator docs.

## Map types

Each target has its own type names. Map each webrpc type once, then reuse the map. This example shows a few types. Map every core type your target supports.

```go title="main.go.tmpl"
{{- $typeMap := dict -}}
{{- set $typeMap "null" "null" -}}
{{- set $typeMap "any" "object" -}}
{{- set $typeMap "bool" "boolean" -}}
{{- set $typeMap "int64" "number" -}}
{{- set $typeMap "string" "string" -}}
{{- set $typeMap "timestamp" "string" -}}
{{- set $typeMap "map" "object" -}}
{{- set $typeMap "[]" "array" -}}
```

Print a type with `{{ get $typeMap .Type }}`.

Timestamps must serialize to ECMAScript ISO 8601 format, `YYYY-MM-DDTHH:mm:ss.sssZ`.

## Print nested types

Types can nest, such as `map<string,map<string,User>>`. Render them with a recursive template.

```go title="main.go.tmpl"
{{- define "type" -}}
{{- $typeMap := .TypeMap -}}

{{- if isMapType .Type -}}
    map[{{mapKeyType .Type}}]{{template "type" dict "Type" (mapValueType .Type) "TypeMap" $typeMap}}
{{- else if isListType .Type -}}
    []{{template "type" dict "Type" (listElemType .Type) "TypeMap" $typeMap}}
{{- else if isCoreType .Type -}}
    {{ get $typeMap .Type }}
{{- else -}}
    *{{.Type}}
{{- end -}}

{{- end -}}
```

## Split into sub-templates

Call a sub-template and pass it values with `dict`.

```go title="main.go.tmpl"
{{ template "type" dict "Type" .Type "TypeMap" $typeMap }}
```

## Look at a real generator

The [gen-golang](https://github.com/webrpc/gen-golang) repo is a full template generator. Its folder looks like this:

```text title="gen-golang"
main.go.tmpl     entry point, the "main" template
help.go.tmpl     the "help" template behind -h
types.go.tmpl    type definitions
struct.go.tmpl   struct types
enum.go.tmpl     enum types
errors.go.tmpl   error types
client.go.tmpl   client code
server.go.tmpl   server code
```

## Next steps

- [Template functions](/docs/write-your-own/template-functions) lists the helpers you can call.
- [Local and Git targets](/docs/write-your-own/local-and-git-targets) shows how to load your templates.
- [Interop tests](/docs/write-your-own/interop-tests) checks your generator against the reference schema.
