---
title: OpenAPI
description: Export your webrpc schema as an OpenAPI 3.0.0 spec, then use any OpenAPI generator for clients and servers.
---

## Overview

The `openapi` target writes an OpenAPI 3.0.0 spec from your schema. Use it with an OpenAPI generator, such as [swagger-codegen](https://github.com/swagger-api/swagger-codegen#overview), to build clients and servers.

## Generate the spec

```sh title="terminal"
webrpc-gen -schema=hello-api.ridl -target=openapi -out=./openapi.yaml
```

## Next steps

- [Read the Go generator](/docs/generators/go) for generated Go code instead.
- [See the generator list](/docs/getting-started/introduction) for all targets.
