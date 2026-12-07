---
title: Python
description: Generate Python 3.13+ types, sync and async clients, and a server for WSGI, ASGI or any framework, with no dependencies, with the python target.
---

## Overview

The `python` target generates one module of Python 3.13+ code. The module imports only the standard library.

- A `@dataclass` per struct, a `StrEnum` per enum and a `type` statement per alias. RIDL comments become docstrings.
- A sync client and an async client per service. They send requests with a transport: `urllib.request` by default, or any HTTP library you wrap.
- A server per service with a framework-free core, `handle(request)`, plus `wsgi_app` and `asgi_app` to serve it from any WSGI or ASGI server or framework.
- [REST routes](/docs/schema/rest-routes) on the client and the server.
- [Streams](#streams) and [files](#files), wire-compatible with the Go server and client.

ruff, `mypy --strict` and pyright in strict mode pass on the generated module. [_examples/python-basics](https://github.com/webrpc/webrpc/tree/master/_examples/python-basics) is a complete server, client and tests on the standard library alone. [_examples/python-frameworks](https://github.com/webrpc/webrpc/tree/master/_examples/python-frameworks) serves a service from FastAPI, Flask and Django. The snippets on this page use the python-basics schema.

> [!NOTE]
> This page covers the Python generator of webrpc-gen v0.57.0 and later. Earlier releases generate an httpx client and a WSGI-only server. See [Migrate from v0.56.0](#migrate-from-v0560). [Streams](#streams) and [files](#files) need v0.58.0 and later: v0.57.0 rejects stream methods and the `file` type.

## Generate

```sh title="terminal"
webrpc-gen -schema=example.ridl -target=python -client -server -out=./example_gen.py
```

## Options

| Flag                  | Default | Description                                                             |
| --------------------- | ------- | ----------------------------------------------------------------------- |
| `-client`             | `false` | Generate the sync and async clients.                                    |
| `-server`             | `false` | Generate the service protocols, the servers, `wsgi_app` and `asgi_app`. |
| `-schemaHash=false`   | `true`  | Omit the schema version and hash constants.                             |
| `-webrpcHeader=false` | `true`  | Do not send the `Webrpc` header from the client.                        |

## Server

Implement the generated `Example` protocol with plain methods. Each method takes a `RequestContext` first, then the schema's arguments. It returns `None` for no outputs, the value for one, or a tuple for several.

```python title="service.py"
from example_gen import GetUserRequest, GetUserResponse, RequestContext, UserNotFound


class ExampleService:
    def get_user_v2(self, ctx: RequestContext, get_user_request: GetUserRequest) -> GetUserResponse | None:
        user = USERS.get(get_user_request.user_id)
        if user is None:
            raise UserNotFound(f"no user {get_user_request.user_id}")
        return GetUserResponse(code=200, user=user)

    # the protocol's other methods go here too.
```

mypy and pyright check the class against the protocol where you pass it to the server. A method that raises a `WebrpcError` answers with that error. Any other exception answers `500 WebrpcServerPanic`, without its text, and is logged.

### Serve it with WSGI

```python title="server.py"
from wsgiref.simple_server import make_server

from example_gen import ExampleServer, wsgi_app

app = wsgi_app(ExampleServer(ExampleService()))
make_server("127.0.0.1", 4242, app).serve_forever()
```

Any WSGI server runs `app`, such as gunicorn, uWSGI or waitress. The server answers a method without routes at `POST <basepath><Service>/<Method>`, with the schema's [`pathcase`](/docs/schema/ridl-overview#path-casing). A method with routes is served only on its routes. `wsgi_app` takes several servers, such as every service of the schema, and sends each request to the one with a route for its path. It serves the paths below its mount point.

### Hooks and options

`ExampleServer(service, *, on_request=None, on_error=None, max_body_size=32 << 20)`:

- `on_request(ctx)` runs once the route is known, before the body is decoded. It reads `ctx.headers` and `ctx.annotations`, fills `ctx.state` for the method, and rejects a request by raising a `WebrpcError`.
- `on_error(ctx, err)` sees every error response, for logging or metrics.
- A request body over `max_body_size` bytes gets `400 WebrpcBadRequest`.

```python title="server.py"
def authenticate(ctx: RequestContext) -> None:
    header = ctx.annotations.get("auth")  # + @auth = X-Access-Key
    if header is not None and ctx.headers.get(header.lower()) != ACCESS_KEY:
        raise Unauthorized(f"missing or wrong {header}")


server = ExampleServer(ExampleService(), on_request=authenticate)
```

Headers a method or hook sets in `ctx.response_headers` go on the response.

### Async services and ASGI

An async service implements `AsyncExample`: the same methods, as `async def`. `asgi_app` serves it from uvicorn, hypercorn or any ASGI framework:

```python title="server.py"
import uvicorn

from example_gen import ExampleServer, GetUserRequest, GetUserResponse, RequestContext, asgi_app


class AsyncExampleService:
    async def get_user_v2(self, ctx: RequestContext, get_user_request: GetUserRequest) -> GetUserResponse | None:
        ...

    # the protocol's other methods go here too.


uvicorn.run(asgi_app(ExampleServer(AsyncExampleService())), port=4242)
```

- `asgi_app` and `handle_async` run async methods and hooks on the event loop, and sync ones in a worker thread. A sync service works under ASGI too.
- `wsgi_app` and `handle` call methods synchronously. An `async def` method gets a `500`, logged as `Example.GetUserV2 is async: serve it with handle_async or asgi_app`.
- A class that mixes sync and async methods fits neither protocol, so the type checkers reject it.

## Frameworks

The generated code imports no framework. A framework hosts the server in one of two ways:

- **Mount** `wsgi_app` or `asgi_app` below a path, next to the framework's own routes. App-wide middleware still wraps it. Route dependencies, Flask's request hooks and Django's middleware do not.
- **A view** that calls `server.handle`, inside the framework's router, so its middleware, sessions and auth apply.

| Framework | Mount                                                                      | View                           |
| --------- | -------------------------------------------------------------------------- | ------------------------------ |
| FastAPI   | `app.mount("/api", asgi_app(server))`                                      |                                |
| Flask     | `DispatcherMiddleware(app.wsgi_app, {"/api": wsgi_app(server)})`           | a view calling `server.handle` |
| Django    | `DispatcherMiddleware(get_wsgi_application(), {"/api": wsgi_app(server)})` | a view calling `server.handle` |

`DispatcherMiddleware` comes from werkzeug. [_examples/python-frameworks](https://github.com/webrpc/webrpc/tree/master/_examples/python-frameworks) has each of these, with tests. A view builds an `HTTPRequest` from the framework's request. It checks the request with `preflight` before it reads a bounded body. This view is from python-frameworks, whose schema has `basepath = /rpc`. List every HTTP verb your routes use in `methods`:

```python title="flask_app.py"
@app.route("/rpc/<path:method>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
def webrpc(method: str) -> Response:
    # request.path is decoded: the server takes the path encoded again.
    url = quote(request.path) + ("?" + request.query_string.decode("latin-1") if request.query_string else "")
    head = HTTPRequest(request.method, url, dict(request.headers))
    response = server.preflight(head)
    if response is None:
        response = server.handle(replace(head, body=request.stream.read(server.max_body_size + 1)))
    if getattr(response, "stream", None) is not None:  # a stream method (v0.58.0 and later): sent line by line
        return Response(response.stream, response.status, response.headers)
    return Response(response.body, response.status, response.headers)
```

The Django view is `csrf_exempt`, as webrpc clients send no CSRF token. That is safe only when callers authenticate with a bearer token or an API key header. Calls authenticated by the session cookie need CSRF protection.

## Client

```python title="client.py"
from example_gen import ExampleClient, GetUserRequest, UserNotFound

client = ExampleClient("http://127.0.0.1:4242", headers={"X-Access-Key": "example-key"})
try:
    response = client.get_user_v2(GetUserRequest(user_id=404))
except UserNotFound as err:
    print(err.status, err.cause)
```

`ExampleClient(base_url, transport=None, *, headers=None)` has one method per RPC, in `snake_case`. A service with stream or file methods adds `max_body_size=32 << 20`; see [Files](#files).

- `base_url` is everything before the method path: `http://host`, or `http://host/api` for an app mounted at `/api`.
- `headers` go on every request.
- Optional arguments default to `None` when every argument after them is optional too: `client.find_users("o")` or `client.find_users("o", limit=1)`.

A failed call raises the server's error, `WebrpcRequestFailed` when the request could not be sent, or `WebrpcBadResponse` when the response could not be read.

### Transports

A transport is any callable that sends an `HTTPRequest` and returns the `HTTPResponse`:

```python
type Transport = Callable[[HTTPRequest], HTTPResponse]
```

The default, `UrllibTransport(timeout=30.0, context=None)`, opens one connection per call and follows no redirects. To reuse connections, add retries or use a proxy, wrap the HTTP library you use. [transports.py](https://github.com/webrpc/webrpc/blob/master/_examples/python-frameworks/transports.py) has tested transports over httpx and requests, a few lines each:

```python
import httpx

from transports import httpx_transport

client = ExampleClient("https://api.example.com", httpx_transport(httpx.Client(timeout=10)))
```

A server's `handle` is a transport too. It runs a client against a server in-process, without sockets:

```python
client = ExampleClient("http://test", ExampleServer(ExampleService()).handle)
```

### Async client

`AsyncExampleClient` has the same methods, as `async def` — except stream methods, which are plain `def` methods returning an `AsyncStreamReader` (do not `await` them):

```python
response = await AsyncExampleClient("http://127.0.0.1:4242").get_user_v2(GetUserRequest(user_id=1))
```

Its transport is an `AsyncTransport`, `Callable[[HTTPRequest], Awaitable[HTTPResponse]]`. The default runs `UrllibTransport` in a worker thread. A cancelled call raises `CancelledError`, but that thread runs on until urllib returns. For many concurrent calls or real cancellation, pass an async transport. transports.py has them for aiohttp and httpx:

```python
import aiohttp

from transports import aiohttp_transport

async with aiohttp.ClientSession() as session:
    client = AsyncExampleClient("https://api.example.com", aiohttp_transport(session))
```

A server's `handle_async` is an `AsyncTransport`, for in-process tests.

## Streams

A method with a stream output, `=> stream (...)`, returns an iterator of its results. The service method is a generator, or an async generator for an async service. Each `yield` is one message, a tuple when there are several outputs. Raise an error to end the stream with it.

```python title="service.py"
# Count(n: uint32) => stream (number: uint32)
class SyncService:  # for handle and wsgi_app
    def count(self, ctx: RequestContext, n: int) -> Iterator[int]:
        yield from range(1, n + 1)


class AsyncService:  # for handle_async and asgi_app
    async def count(self, ctx: RequestContext, n: int) -> AsyncIterator[int]:
        for number in range(1, n + 1):
            yield number
```

`handle`, `wsgi_app` and `asgi_app` send each message as one JSON line, as the Go server does. While the method waits, the server sends a keep-alive line every 10 seconds. Set `ExampleServer(service, stream_keep_alive=...)` to change it, or `None` to turn it off. When the client leaves, the server closes the generator, so its `finally` runs. Under `asgi_app`, an async method is cancelled at once; a sync method's pull in flight finishes in its worker thread first. Under `wsgi_app` it happens once the WSGI server fails to write, after the pull in flight returns.

The client method returns a reader. Iterate it. To leave a stream early, use `with` or `async with`, or call `close()` or `aclose()`, which closes the connection. A bare `break` doesn't guarantee cleanup: the connection stays open while the reader is still referenced. Keep-alive lines never appear as messages, and a struct message is `T | None`, as for a unary call.

```python title="client.py"
with client.count(3) as numbers:
    for number in numbers:
        print(number)

async with async_client.count(3) as numbers:  # the request is sent here
    async for number in numbers:
        print(number)
```

- The sync call raises an HTTP error, such as a `4xx` before the stream, at the call.
- The async client sends the request on `async with`, or on the first pull of `async for` without it, and raises there.
- An error the server sends on the stream raises its class on the next pull. A read error, or a body that ends mid-line or before its `Content-Length`, raises `WebrpcStreamLost`. A body that ends cleanly after a complete line ends the iteration.

A transport streams when `request.stream_response` is set. It returns at the response headers, with the body's chunks in `HTTPResponse.stream`. `UrllibTransport` and the transports in transports.py do this. Only `UrllibTransport` checks a body cut short of its `Content-Length`: a custom transport must raise from its chunk iterator when the body ends early, and its stream iterator must provide `close()` (or `aclose()` for an async transport) so early exit releases the connection. In a framework view, return `response.stream` as the framework's streaming response, as in [python-frameworks](https://github.com/webrpc/webrpc/tree/master/_examples/python-frameworks).

## Files

A [`file`](/docs/schema/files) argument or output is a `WebrpcFile`, held whole in memory:

```python
@dataclass(frozen=True, slots=True)
class WebrpcFile:
    data: bytes
    name: str | None = None  # the file name the sender gave
    content_type: str | None = None  # its media type
```

The service takes files and returns one like any other value. The client sends uploads as `multipart/form-data` and returns a download as a `WebrpcFile`, as Go's client and server do.

```python title="service.py"
# Upload(title: string, data: file) => (id: uint64)
def upload(self, ctx: RequestContext, title: str, data: WebrpcFile) -> int:
    return self.store.save(title, data.name, data.data)


# Download(id: uint64) => (data: file)
def download(self, ctx: RequestContext, id: int) -> WebrpcFile:
    doc = self.store.load(id)
    return WebrpcFile(doc.data, name=doc.name, content_type="application/pdf")
```

```python title="client.py"
id = client.upload("Report", WebrpcFile(pdf, name="report.pdf", content_type="application/pdf"))
report = client.download(id)  # await it on the async client
```

- The server's `max_body_size` caps the whole upload. It doesn't cap the file a method returns.
- The client's `max_body_size`, 32 MiB by default, caps what it reads itself: each stream message, and a file method's upload and response. Other responses are read whole by the transport.
- A required file whose part is missing gets `400 WebrpcBadRequest` before the method runs, where Go passes `nil`. A part's bytes are kept as sent: a `quoted-printable` part is not decoded, as Go decodes it.
- Go's client sends uploads chunked, which `wsgiref` can't read. Serve uploads from Go clients with gunicorn, werkzeug's server or over ASGI.

## Errors

Every webrpc and schema error is a subclass of `WebrpcError`, with a fixed name, code, message and HTTP status. Raise one with an optional cause:

```python
raise UserNotFound(f"no user {user_id}")
```

On the client, catch the class. Its `status`, `code`, `name` and `message` come from the generated class, and `err.cause` from the server. A code the client does not know raises a plain `WebrpcError` that keeps what the server sent.

## REST routes

A method with routes is served on them, with the same service method. The client calls the method's first route. A path param binds the argument of that name. On `GET` and `DELETE`, the other arguments are query params.

On a route that declares several success codes, such as `+ success 200|201`, the method picks one with `ctx.status`:

```python
# a method with `+ success 200|201` routes, which python-basics does not have.
def upsert_item(self, ctx: RequestContext, item: Item | None) -> Item | None:
    if self.insert(item):
        ctx.status = 201
    return item
```

See [REST routes](/docs/schema/rest-routes) for the schema side.

## Unit tests

A service method is a plain method, so a test calls it without a server. `RequestContext()` stands in for a request.

```python title="test_service.py"
def test_unknown_user(self) -> None:
    with self.assertRaises(UserNotFound):
        ExampleService().get_user_v2(RequestContext(), GetUserRequest(user_id=404))
```

To test through the client and the server, pass `server.handle` as the transport, as above.

## Types

| webrpc                                           | Python                                   |
| ------------------------------------------------ | ---------------------------------------- |
| `bool`                                           | `bool`                                   |
| `byte`, `uint8` ... `uint64`, `int8` ... `int64` | `int`, range-checked for its width       |
| `float32`, `float64`                             | `float`                                  |
| `string`                                         | `str`                                    |
| `bigint`                                         | `int`, a decimal string on the wire      |
| `timestamp`                                      | `datetime` with a time zone, sent in UTC |
| `any`                                            | `Any`                                    |
| `[]byte`, `[]uint8`                              | `bytes`, a padded base64 string          |
| `[]T`, `map<K,V>`                                | `list[T]`, `dict[K, V]`                  |
| struct                                           | `@dataclass(kw_only=True)`               |
| enum                                             | `StrEnum`                                |
| required struct field, argument or output        | `T \| None`                              |
| optional `name?: T`                              | `T \| None = None`                       |
| `file`                                           | `WebrpcFile`, see [Files](#files)        |

- Fields, arguments and methods are the `snake_case` of the schema name, such as `user_id` for `userId`. The wire keeps the schema name. A Python keyword, or a builtin the module uses, gets a `_` suffix, such as `class_` or `int_`.
- Two names that would collide in Python fail generation, with a message naming both.
- A `null` or missing list or map is empty, as Go sends `null` for a nil slice or map.
- Methods marked `@deprecated` get `@warnings.deprecated` on the client and the service protocols.

## Limits

- Stream inputs fail generation.
- Stream methods with a succinct `any` or `map` output, or a top-level `webrpcError` output key, fail generation.
- Timestamps keep microsecond precision. The nanoseconds of a Go timestamp are dropped.
- Decoding is stricter than Go's. A missing required scalar, string, timestamp or enum, or an unknown enum value, is an error where Go reads the zero value. So is a missing required file, which Go passes as `nil`.

## Migrate from v0.56.0

The Python API changed. Regenerate, then update your code:

- Python 3.13 or newer is required.
- The client no longer uses httpx. `ExampleClient(base_url, client=httpx.Client())` becomes `ExampleClient(base_url)`, or `ExampleClient(base_url, httpx_transport(httpx.Client()))` with the transport from transports.py.
- `ExampleServer(service)` is no longer a WSGI app. Serve `wsgi_app(ExampleServer(service))`.
- Service methods take a `RequestContext` first: `def get_user_v2(self, ctx, get_user_request)`.
- Fields and arguments are `snake_case`, `user.user_id` for `user.userId`, and dataclasses take keyword arguments only.
- In the JSON body, inline arguments and outputs with `json` metadata use their `json` name, as the Go generator does, where v0.56.0 used their schema name; REST path and query params keep the argument's name. A `json = -` argument is never in the JSON body but is still sent as a path or query param when its route has one, and a `json = -` output is never sent. Struct fields and everything else keep their wire names.
- `WebRPCError` is now `WebrpcError`. An error's first argument is its cause, as in `UserNotFound("no user 7")`, and its message is fixed.
- Enums are `StrEnum`s.
- A naive `datetime` is refused on output, where v0.56.0 sent it as UTC. Use timezone-aware values, such as `datetime.now(UTC)`.
- `[]uint8` is `bytes`, sent as a base64 string, as Go sends it. v0.56.0 sent a list of integers. Old and new peers can't decode each other's `[]uint8` values, so upgrade both sides together.
- A method with REST routes is served and called only on its routes, where v0.56.0 used the default RPC path, `POST <basepath><Service>/<Method>`, for every method. If none of the method's routes is the old POST path, the old path is no longer the method's RPC endpoint: it gets a 404, a 405 when a route uses the same path with another verb, or whichever route matches it, such as `POST /Items/{id}`, which may bind `GetItem` as a path parameter of this or another method. An upgraded client also fails against a v0.56.0 server: upgrade clients and servers together. A route at the old path, such as `+ POST /Items/GetItem` for `/rpc/Items/GetItem` with `basepath = /rpc`, keeps an old client working only if the method's JSON keys did not change (see the `json` metadata bullet above).

## Next steps

- [Read the full generator guide](https://github.com/webrpc/webrpc/blob/master/gen/python/README.md), with every wire rule and known gap.
- [Run python-basics](https://github.com/webrpc/webrpc/tree/master/_examples/python-basics) for a complete server, client and tests.
- [Declare REST routes](/docs/schema/rest-routes) in your schema.
