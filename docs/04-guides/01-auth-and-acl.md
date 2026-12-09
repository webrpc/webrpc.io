---
title: Auth and ACL
description: Add authentication and per-method access control to a webrpc server with plain HTTP middleware and one ACL table.
---

webrpc doesn't decide how you do auth. A generated server is just handlers and endpoints over plain HTTP, so authentication and access control are yours to design: JWTs, sessions, cookies, API keys, your own middleware or your framework's. webrpc gives you the hooks and stays out of the way.

This guide shows one pattern that we use in practice and that works well: JWT sessions, roles from your user store, and one ACL table that every call is checked against. Take it as a starting point, not a rule.

In Go, the generated server is a plain `http.Handler`, so auth is HTTP middleware in front of it. Your methods don't take a `token` argument, and you don't need an auth framework.

The [golang-api-acl](https://github.com/webrpc/webrpc/tree/master/_examples/golang-api-acl) example has the full code. It is a few hundred lines of Go, in two files you can copy into your project and change:

- `rpc/acl.go`: one line per method, saying who may call it.
- `rpc/auth.go`: the middleware and helpers.

## How a request flows

Three middlewares run before the webrpc handler:

1. **`VerifyToken`** checks `Authorization: Bearer <jwt>`. A request without the header goes on as anonymous. A header with a bad, empty or expired token is rejected with `401`. It is never downgraded to anonymous.
2. **`Session`** looks up the token's subject in your user store and puts a session type (`Public`, `User` or `Admin`) and the user on the request context. The role and the ban flag come from the store, not the token, so a ban takes effect on the next call.
3. **`AccessControl`** finds the method being called and checks the session against the ACL table. Anything the table does not allow is denied: `401` for anonymous callers, `403` for signed-in ones.

The handler then runs, and it can read the session and user for checks on a single resource.

## Declare the session types

The session types and the auth errors live in the schema, so every client gets them as types:

```ridl title="proto/api.ridl"
# Enum order is the privilege order: Public < User < Admin.
enum SessionType: uint8
  - Public # anonymous access (no credentials)
  - User   # authenticated user JWT
  - Admin  # authenticated admin JWT

error 1000 Unauthorized     "Unauthorized access" HTTP 401
error 1001 PermissionDenied "Permission denied"   HTTP 403
error 1002 SessionExpired   "Session expired"     HTTP 401
```

## Write the ACL table

The table maps each service and method to the session types allowed to call it. You can read who calls what at a glance:

```go title="rpc/acl.go"
var rpcMethodACL = Config[ACL]{
	"Store": {
		"Ping":         NewACL(SessionType_Public, SessionType_User, SessionType_Admin),
		"ListProducts": NewACL(SessionType_Public, SessionType_User, SessionType_Admin),
		"GetProfile":   NewACL(SessionType_User, SessionType_Admin),
		"PlaceOrder":   NewACL(SessionType_User),
		"ListOrders":   NewACL(SessionType_User, SessionType_Admin),
	},
	"Admin": {
		"ListUsers": NewACL(SessionType_Admin),
		"BanUser":   NewACL(SessionType_Admin),
	},
}
```

`ACL` is a bitfield with one bit per `SessionType`. `Config[T]` is a generic `map[service]map[method]T`, so the same lookup can carry other per-method settings, such as rate limits.

## Check the table at startup

A method you add to the schema must also be added to the table. `Verify` checks the table against the generated `WebRPCServices` list. It fails on a missing method and on a stale entry for a method that was removed:

```go title="rpc/rpc.go"
if err := rpcMethodACL.Verify(proto.WebRPCServices); err != nil {
	return nil, err
}
```

The server refuses to start, and a test fails, so a new method can't ship open by accident.

## Find the method without parsing paths

The generated `proto.WebrpcMethods()` maps each request path to its service and method. `AccessControl` looks the path up there, with no string splitting:

```go title="rpc/auth.go"
func (c Config[T]) Get(path string) (v T, ok bool) {
	m, ok := proto.WebrpcMethods()[path]
	if !ok {
		return v, false
	}
	v, ok = c[m.Service()][m.Name()]
	return v, ok
}
```

A path that isn't a webrpc method passes through, so the webrpc handler answers `404`.

## Mount the middleware

Mount the three middlewares in a router group in front of the generated servers. The example uses chi, but any router that takes `http.Handler` middleware works:

```go title="rpc/rpc.go"
r.Group(func(r chi.Router) {
	r.Use(VerifyToken(authOpts))
	r.Use(Session(authOpts))
	r.Use(AccessControl(rpcMethodACL, authOpts))

	r.Handle("/v1/Store/*", proto.NewStoreServer(s))
	r.Handle("/v1/Admin/*", proto.NewAdminServer(s))
})
```

## Check one resource in the handler

The ACL decides who may call a method. A rule about one resource, such as "users read only their own orders", goes in the handler, which reads the session from the context:

```go title="rpc/store.go"
func (s *RPC) ListOrders(ctx context.Context, userID string) ([]*proto.Order, error) {
	sessionType, _ := GetSessionType(ctx)
	u, _ := GetUser(ctx)
	if sessionType != SessionType_Admin && (u == nil || u.Id != userID) {
		return nil, proto.ErrPermissionDenied.WithCausef("cannot list orders for user %q", userID)
	}
	// ...
}
```

## Send the token from the web client

The TypeScript client has **zero dependencies in the browser**, and its constructor takes a `fetch` function. To add the token, wrap `fetch`:

```ts title="api.ts"
import { Store } from './api.gen';

const authFetch: typeof fetch = (input, init) =>
	fetch(input, {
		...init,
		headers: { ...(init?.headers as Record<string, string>), Authorization: `Bearer ${token}` }
	});

export const store = new Store('https://api.example.com', authFetch);
```

Each method also takes an optional `headers` argument, for a header on one call only. The errors from the schema reach the client typed, so a `SessionExpiredError` can trigger a sign-in.

## Variant: rules in the schema

You can put the rule next to each method instead of in a Go map. Add an annotation:

```ridl
service Admin
  - BanUser(userId: string) => (user: User)
    + @auth = admin
```

Then read it in `AccessControl` with `proto.WebrpcMethods()[r.URL.Path].Annotation("auth")`. The trade-off is that your access rules become part of the public schema. See [Annotations](/docs/schema/annotations).

## Run the example

```sh title="terminal"
cd _examples/golang-api-acl
make run
```

In another terminal, mint a token and call a method:

```sh title="terminal"
USER_TOKEN=$(go run . -token=user-1)

curl -s -X POST http://127.0.0.1:4242/v1/Store/GetProfile \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $USER_TOKEN" -d '{}'
```

The [example README](https://github.com/webrpc/webrpc/tree/master/_examples/golang-api-acl) has more calls: anonymous, user and admin.

## Next steps

- Declare the errors in [Errors](/docs/schema/errors).
- Tag methods in [Annotations](/docs/schema/annotations).
- Read the [Go generator](/docs/generators/go) options.
