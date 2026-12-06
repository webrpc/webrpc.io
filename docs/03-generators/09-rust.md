---
title: Rust
description: Generate Rust types, a server trait served by any tower-compatible framework and an async client with the rust target.
---

## Overview

The `rust` target generates one module of Rust 1.88+ code for edition 2024. It makes both the server and the client.

- Serde types for every struct, enum and error.
- A server trait with one `async fn` per RPC, and a server that is a tower `Service` over `http` types. Mount it on axum, hyper or any tower-based stack. `handle(request)` serves the rest.
- An async client that sends its requests with a `Transport`, `reqwest` by default.

The generated code names no async runtime: your HTTP server or client brings one. [_examples/rust-basics](https://github.com/webrpc/webrpc/tree/master/_examples/rust-basics) is a complete axum server and reqwest client. The snippets on this page use its schema, except where they say otherwise.

## Frameworks

The generated code is not tied to a web framework. The server is a `tower_service::Service` over `http` types, so any tower-based stack mounts it as it is. For anything else, `handle(request)` takes an `http::Request` and returns an `http::Response`. With `-tower=false`, the server drops the `tower-service` dependency and keeps `handle`.

We mounted the rust-basics server on each of these and called it with the generated client, a schema error included:

| Framework         | Mount                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| axum 0.8          | `Router::new().route_service("/v1/Example/{*method}", server)`, or `.fallback_service(server)`                                                                             |
| hyper 1           | `TowerToHyperService::new(server)` from hyper-util, or `server.handle(req)` in a `service_fn`                                                                              |
| tower, tower-http | `ServiceBuilder` layers around the server. See the note below.                                                                                                             |
| poem 3            | `Route::new().at("/v1/Example/*method", server.compat())`, with poem's `tower-compat` feature                                                                              |
| salvo 0.89        | `Router::with_path("v1/Example/{**method}").goal(TowerServiceCompat::<ReqBody, _, _, _>::compat(server))`, with salvo's `tower-compat` feature. salvo 0.89 needs Rust 1.89 |
| actix-web 4       | Via a short bridge that calls `handle`: see [actix-web](https://github.com/webrpc/webrpc/blob/master/gen/rust/README.md#actix-web) in the generator README                 |

A layer that answers a request itself, such as tower-http's `CorsLayer`, `TimeoutLayer` or `RequestBodyLimitLayer`, needs a response body that implements `Default`. Put it on an axum `Router`, or box the server's body under it with `.map_response(|res| res.map(|body| body.boxed_unsync()))` from `http_body_util::BodyExt`.

[rust-basics](https://github.com/webrpc/webrpc/tree/master/_examples/rust-basics) is the complete example, on axum. axum is only that example's choice: the generated code does not depend on it.

The client sends its requests with `reqwest::Client` out of the box. With `-reqwest=false`, it has no HTTP client dependency: implement the small `Transport` trait for any HTTP client, such as hyper-util's. Add it next to the dependencies from the generated header:

```toml title="Cargo.toml"
hyper = "1"
hyper-util = { version = "0.1", features = ["client-legacy", "http1", "tokio"] }
```

```rust title="src/lib.rs"
use example::{BoxError, RequestBody, Transport};
use hyper_util::client::legacy::{Client, connect::HttpConnector};

struct HyperTransport(Client<HttpConnector, RequestBody>);

impl Transport for HyperTransport {
    type ResponseBody = hyper::body::Incoming;

    async fn send(&self, request: http::Request<RequestBody>) -> Result<http::Response<hyper::body::Incoming>, BoxError> {
        Ok(self.0.request(request).await?)
    }
}
```

Build it with `HyperTransport(Client::builder(hyper_util::rt::TokioExecutor::new()).build_http())`. [Transport](#transport) below wraps `reqwest::Client` to add a header.

## Generate

```sh title="terminal"
webrpc-gen -schema=example.ridl -target=rust -server -client -out=./src/example.gen.rs
```

Declare the module with `#[rustfmt::skip]`. The generated code is not rustfmt-formatted.

```rust title="src/lib.rs"
#[rustfmt::skip]
#[path = "example.gen.rs"]
mod example;
```

To keep a formatted copy instead, drop the attribute and run `cargo fmt` after each generate.

## Options

| Flag                  | Default | Description                                               |
| --------------------- | ------- | --------------------------------------------------------- |
| `-client`             | `false` | Generate the clients and the `Transport` trait.           |
| `-server`             | `false` | Generate the service traits and their servers.            |
| `-reqwest=false`      | `true`  | Do not implement `Transport` for `reqwest::Client`.       |
| `-tower=false`        | `true`  | Do not implement `tower_service::Service` on the servers. |
| `-webrpcHeader=false` | `true`  | Do not send the `Webrpc` header from the client.          |

## Dependencies

The header comment of the generated file lists the exact `[dependencies]` lines for your schema and options. Copy them into `Cargo.toml`.

| Dependency                                                                            | When                                                                               |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `serde = { version = "1", features = ["derive"] }`                                    | Always                                                                             |
| `serde_json = { version = "1", features = ["float_roundtrip"] }`                      | Always                                                                             |
| `chrono = { version = "0.4", default-features = false, features = ["std", "serde"] }` | The schema uses `timestamp`                                                        |
| `bytes = "1"`, `http = "1"`, `http-body = "1"`, `http-body-util = "0.1"`              | `-server` or `-client`, or the schema uses `file`                                  |
| `tower-service = "0.3"`                                                               | `-server` without `-tower=false`                                                   |
| `multer = "3"`, `futures-core = "0.3"`                                                | `-server` and a method uploads a file                                              |
| `futures-channel = "0.3"`, `futures-core = "0.3"`                                     | `-server` and a method streams                                                     |
| `futures-core = "0.3"`                                                                | `-client` and a method streams                                                     |
| `reqwest = { version = "0.13", default-features = false }`                            | `-client` without `-reqwest=false`. Add a TLS feature, such as `rustls`, for https |

## Server

Implement the generated trait with plain `async fn`s. Each method takes a `&RequestContext` (the method, URI, headers and extensions of the request) and owned arguments. It returns `Result<_, WebrpcError>`: `()` for no outputs, the value for one, a tuple for several, or the response struct for a succinct method.

```rust title="src/lib.rs"
use example::{Example, ExampleServer, GetUserRequest, GetUserResponse, RequestContext, User, WebrpcError};

struct MyService;

impl Example for MyService {
    async fn ping(&self, _ctx: &RequestContext) -> Result<(), WebrpcError> {
        Ok(())
    }

    async fn get_user_v2(&self, _ctx: &RequestContext, req: GetUserRequest) -> Result<GetUserResponse, WebrpcError> {
        if req.user_id == 911 {
            return Err(WebrpcError::USER_NOT_FOUND.with_cause(format!("no user {}", req.user_id)));
        }
        let user = User { id: req.user_id, ..Default::default() };
        Ok(GetUserResponse { user, ..Default::default() })
    }

    // the trait's other methods go here too.
}
```

Copy the method signatures from the generated trait; the compiler lists any you miss. A handler that panics answers `500 WebrpcServerPanic`.

### Mount it on axum

`ExampleServer` is cheap to clone and implements `tower_service::Service`. It serves `POST <basepath><Service>/<Method>` and the [REST routes](/docs/schema/rest-routes) of its methods. The prefix is the schema's `basepath`, `/rpc/` when it is unset. rust-basics sets `/v1/`.

```rust title="src/main.rs"
let server = ExampleServer::new(MyService);
let app = axum::Router::new().route_service("/v1/Example/{*method}", server);
let listener = tokio::net::TcpListener::bind("127.0.0.1:4242").await?;
axum::serve(listener, app).await
```

### Options

Set the request body limit (32 MiB by default) and a hook that sees every error response:

```rust
let options = ServerOptions::default()
    .max_body_size(64 << 20)
    .on_error(|ctx, err| eprintln!("{} {}: {err}", ctx.method(), ctx.uri().path()));
let server = ExampleServer::new(MyService).with_options(options);
```

### Plain hyper, without tower

With `-tower=false`, drop `tower-service` from `Cargo.toml`. `handle(request)` serves one request from hyper or any other HTTP server:

```rust
// needs hyper, which rust-basics does not use.
let server = ExampleServer::new(MyService);
let svc = hyper::service::service_fn(move |req: http::Request<hyper::body::Incoming>| {
    let server = server.clone();
    async move { Ok::<_, std::convert::Infallible>(server.handle(req).await) }
});
```

## Client

`ExampleClient::new(base_url, transport)` has one `async` method per RPC. `reqwest::Client` is the default transport.

```rust
let client = example::ExampleClient::new("http://localhost:4242", reqwest::Client::new());
let req = example::GetUserRequest { user_id: 1, ..Default::default() };
match client.get_user_v2(&req).await {
    Ok(resp) => println!("{}", resp.user.username),
    Err(err) if err.is(&example::WebrpcError::USER_NOT_FOUND) => println!("no such user"),
    Err(err) => return Err(err.into()),
}
```

A client method borrows what it only serializes: a `string` is `&str`, a list `&[T]`, and a struct, map, `any`, `bigint` or `[]byte` `&T`. An optional one wraps the borrow: `Option<&str>`, `Option<&[T]>`, `Option<&T>`. Scalars, enums, timestamps and arguments that hold a `file` go by value.

The base URL is everything before the method path: `http://host` for `http://host/rpc/Example/Ping`. It may have a path of its own.

### Transport

Timeouts, TLS, proxies and connection pooling belong to the transport. Configure the `reqwest::Client`, or implement `Transport` to add headers or use another HTTP client:

```rust
use example::{BoxError, RequestBody, Transport};

struct WithToken {
    http: reqwest::Client,
    token: String,
}

impl Transport for WithToken {
    type ResponseBody = reqwest::Body;

    async fn send(&self, mut request: http::Request<RequestBody>) -> Result<http::Response<reqwest::Body>, BoxError> {
        let value = format!("Bearer {}", self.token).parse()?;
        request.headers_mut().insert(http::header::AUTHORIZATION, value);
        self.http.send(request).await
    }
}
```

## Errors

Every webrpc and schema error is an associated constant of one `WebrpcError` struct, such as `WebrpcError::USER_NOT_FOUND`. Return one from a handler to answer with its code and HTTP status. `with_cause` adds a message for this case.

On the client, compare an error with `err.is(&WebrpcError::USER_NOT_FOUND)`, or match on `err.kind()`, a `WebrpcErrorKind` enum. A failed call returns the server's error, `WebrpcRequestFailed` when the request could not be sent, or `WebrpcBadResponse` when the response could not be read.

## Unit tests

A service method is a plain `async fn`, so a test calls it without a server. `RequestContext::default()` is the context of an empty `GET /` request.

```rust title="src/lib.rs"
#[tokio::test]
async fn unknown_user() {
    let req = GetUserRequest { user_id: 911, ..Default::default() };
    let err = MyService.get_user_v2(&RequestContext::default(), req).await.unwrap_err();
    assert!(err.is(&WebrpcError::USER_NOT_FOUND));
}
```

For a method that reads headers, build the context from a request:

```rust
let ctx = RequestContext::from(http::Request::builder().header("x-user", "7").body(()).unwrap().into_parts().0);
```

## Streams

A method with `=> stream (...)` outputs gets a `<Service><Method>Writer` as its last argument. It returns once it has sent everything. `send` borrows its arguments as client methods do, so pass a struct as `&item`. These snippets use the `Stream` service of [tests/interop-rust](https://github.com/webrpc/webrpc/tree/master/tests/interop-rust), since rust-basics has no streams.

```rust
// from tests/interop-rust/stream.ridl; rust-basics has no streams.
// Utc::now() needs chrono's "clock" feature.
async fn countdown(&self, _ctx: &RequestContext, from: u32, mut stream: StreamCountdownWriter) -> Result<(), WebrpcError> {
    for n in (1..=from).rev() {
        stream.send(n, Utc::now()).await?;
    }
    Ok(())
}
```

The response is `application/x-ndjson`, one JSON object per `send`. An error from the method becomes the last line. For keep-alive lines, give the server a timer from your runtime:

```rust
// for a schema with streaming methods.
let options = ServerOptions::default().keep_alive(KeepAlive::new(Duration::from_secs(10), tokio::time::sleep));
```

On the client, a streaming method returns a `<Service><Method>Reader`. Call `next()` in a loop. The reader is also a `futures_core::Stream` of the same items.

```rust
// from tests/interop-rust/stream.ridl.
let mut reader = client.countdown(3).await?;
while let Some(item) = reader.next().await {
    let (n, at) = item?;
    println!("{n} at {at}");
}
```

To test a streaming method, serve one in-memory request with `handle` and read the lines of the body:

```rust
// for the Stream service of tests/interop-rust/stream.ridl.
use http_body_util::{BodyExt, Full};

#[tokio::test]
async fn countdown_sends_three_items() {
    let request = http::Request::post("/rpc/Stream/Countdown")
        .header("content-type", "application/json")
        .body(Full::new(bytes::Bytes::from_static(br#"{"from":3}"#)))
        .unwrap();
    let response = StreamServer::new(MyStreamService).handle(request).await;
    assert_eq!(response.status(), http::StatusCode::OK);
    let body = response.into_body().collect().await.unwrap().to_bytes();
    let items: Vec<serde_json::Value> = body
        .split(|&b| b == b'\n')
        .filter(|line| !line.is_empty())
        .map(|line| serde_json::from_slice(line).unwrap())
        .collect();
    assert_eq!(items.len(), 3);
    assert_eq!(items[0]["n"], 3);
}
```

Stream inputs, `stream Foo(...)`, fail generation.

## Files

An argument that holds a `file` is passed by value. Build one with `WebrpcFile::from_bytes`:

```rust
let png = std::fs::read("me.png")?;
let avatar = WebrpcFile::from_bytes(png).with_name("me.png").with_content_type("image/png");
client.upload_avatar(UploadAvatarRequest { user_id: 7, avatar }).await?;
let file = client.download_avatar(&DownloadAvatarRequest { user_id: 7 }).await?;
let data = file.body.bytes().await?;
println!("{} bytes of {:?}", data.len(), file.content_type);
```

On the server, read an upload to its end before using it, and return a download as a `WebrpcFile`:

```rust
impl Example for MyService {
    // Read an upload to its end before using it.
    async fn upload_avatar(&self, _ctx: &RequestContext, req: UploadAvatarRequest) -> Result<UploadAvatarResponse, WebrpcError> {
        let data = req.avatar.body.bytes().await.map_err(|err| WebrpcError::WEBRPC_BAD_REQUEST.with_cause(err))?;
        Ok(UploadAvatarResponse { size: data.len() as u64 })
    }

    async fn download_avatar(&self, _ctx: &RequestContext, req: DownloadAvatarRequest) -> Result<WebrpcFile, WebrpcError> {
        let data = std::fs::read(format!("avatars/{}.png", req.user_id))
            .map_err(|err| WebrpcError::USER_NOT_FOUND.with_cause(err))?;
        Ok(WebrpcFile::from_bytes(data).with_content_type("image/png"))
    }

    // the trait's other methods go here too.
}
```

The whole request body counts toward `max_body_size`. A method with exactly one `file` input, not a `[]file`, streams it to the handler as it arrives.

## REST routes

A method with routes is served on them, with the same trait method. On a route that declares several success codes, such as `+ success 200|201`, the handler picks one with `ctx.set_status`. `ctx.status()` reads it back.

```rust
// a method with `+ success 200|201` routes, which rust-basics does not have.
async fn upsert_item(&self, ctx: &RequestContext, item: Item) -> Result<Item, WebrpcError> {
    if self.insert(&item) {
        ctx.set_status(http::StatusCode::CREATED);
    }
    Ok(item)
}
```

When a REST route falls outside `<basepath><Service>/`, mount the server as the fallback:

```rust
let app = axum::Router::new().fallback_service(server);
```

The client calls a method's first route. See [REST routes](/docs/schema/rest-routes) for the schema side.

## Types

| webrpc                                           | Rust                                  |
| ------------------------------------------------ | ------------------------------------- |
| `bool`                                           | `bool`                                |
| `byte`, `uint8` ... `uint64`, `int8` ... `int64` | `u8` ... `u64`, `i8` ... `i64`        |
| `int`, `uint`                                    | `i64`, `u64`                          |
| `float32`, `float64`                             | `f32`, `f64`                          |
| `string`                                         | `String`                              |
| `bigint`                                         | `BigInt`, a decimal string            |
| `timestamp`                                      | `chrono::DateTime<chrono::Utc>`       |
| `any`                                            | `serde_json::Value`                   |
| `null`                                           | `Null`                                |
| `[]byte`                                         | `Base64Bytes`, a padded base64 string |
| `[]T`, `map<K,V>`                                | `Vec<T>`, `BTreeMap<K, V>`            |
| `file`, `[]file`                                 | `WebrpcFile`, `Vec<WebrpcFile>`       |
| optional `name?: T`                              | `Option<T>`                           |

- Structs derive `Debug, Clone, PartialEq, Default`, plus `Eq` and `Hash` when no field, at any depth, is a float or `any`. A struct with a file field derives only `Debug` and `Default`. Fields are `snake_case` and keep their wire name.
- A required field on a recursive cycle is `Option<Box<T>>`, as Go sends `null` for a nil pointer.
- Enums derive `Copy`, `Eq`, `Ord` and `Hash`. `as_str()` and `Display` give a member's JSON name. An int-backed enum is `#[repr]` of its integer type, with the schema values as discriminants.
- Methods marked `@deprecated` get `#[deprecated]` on the client and the server trait.

## Next steps

- [Read the full generator guide](https://github.com/webrpc/webrpc/blob/master/gen/rust/README.md), with every wire rule and known gap.
- [Run rust-basics](https://github.com/webrpc/webrpc/tree/master/_examples/rust-basics) for a complete server, client and tests.
- [Declare REST routes](/docs/schema/rest-routes) in your schema.
