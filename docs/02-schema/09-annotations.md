---
title: Annotations
description: Tag a method with annotations such as deprecated or auth. Generators read the ones they know, and your code can read the rest at runtime.
---

## Add an annotation

Put an annotation on its own `+` line under a method. Write `+ @name` for a flag, or `+ @name = value` for a value.

```ridl title="example.ridl"
service Example
  - GetUser(GetUserRequest) => (GetUserResponse)
    + @deprecated = "Use GetUserV2 instead."
    + @internal
  - GetUserV2(GetUserRequest) => (GetUserResponse)
    + @public
    + @auth = X-Access-Key,S2S,Cookies
```

- Use one annotation per line.
- Do not repeat an annotation on the same method.
- Put annotations below the `- Method` line. Annotations above the method are deprecated and produce a warning.

> [!NOTE]
> Quote a value that has spaces, a `#` or an escape. For example, `+ @deprecated = "Use GetUserV2 instead."`.

## Deprecated

`@deprecated` marks a method as deprecated. The value is the message.

- The TypeScript client adds a `@deprecated` JSDoc tag with your message.
- The C# client marks the method `[Obsolete]`.
- The Rust client and server trait get `#[deprecated(note = "...")]`.
- The Python clients and service protocols get `@warnings.deprecated("...")`.

## Auth

`@auth` lists the auth methods that a method accepts. The OpenAPI target matches these names to the security schemes you pass to it.

For sessions and per-method access control, see [Auth and ACL](/docs/guides/auth-and-acl).

## Custom annotations

Any other name is yours to use. The Go server exposes the annotations of the running method.

```go title="middleware.go"
m := proto.MethodCtx(ctx)
if m.HasAnnotation("access") {
    role := m.Annotation("access")
    // check the role
}
```

## Skip methods at generation time

Use `-ignore` to leave out methods with some annotations. Use `-match` to keep only those. The two flags cannot be used together.

```sh title="terminal"
webrpc-gen -schema=example.ridl -target=golang -pkg=admin -server -client -service="Admin" -ignore="@deprecated" -out=./admin/admin.gen.go
```

## Next steps

- Declare the method in [Services and methods](/docs/schema/services-and-methods).
- Route a method over REST in [REST routes](/docs/schema/rest-routes).
