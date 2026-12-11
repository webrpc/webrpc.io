---
title: Streaming
description: Stream typed messages from a server method with SSE-style server-to-client streaming over plain HTTP. Clients read each message as it arrives.
---

## Declare a stream

Put `stream` after `=>` to stream the output of a method.

```ridl title="pets.ridl"
service PetStore
  - WatchPets(WatchPetsRequest) => stream (PetEvent)
```

The server sends many `PetEvent` values. The client gets them one at a time.

The parser accepts `stream` before the method name. No target implements streaming input yet. Go and TypeScript ignore it, and JavaScript, C#, Rust and Python reject it.

```ridl
service Example
  - stream Recv(req: string)
```

## Wire format

webrpc streaming is SSE-style: server to client, over one long-lived plain HTTP response. The response has `Content-Type: application/x-ndjson`. The server writes one JSON message per line. Keep-alive pings are configurable: the Go, TypeScript, JavaScript and Python servers send one every 10 seconds by default, and the Rust server sends none unless you set it. It is not `text/event-stream`, so `EventSource` does not read it. Use a generated client. No new protocol is needed, so load balancers and proxies that handle HTTP keep working.

## Server in Go

The generated server interface gives your method a stream writer. Call `Write` for each message. Return an error to end the stream with a failure.

```go title="server.go"
func (s *Server) WatchPets(
    ctx context.Context, req proto.WatchPetsRequest,
    stream proto.WatchPetsStreamWriter,
) error {
    for event := range s.pets.Subscribe(ctx) {
        if err := stream.Write(event); err != nil {
            return err
        }
    }
    return nil
}
```

The stream writer sends a keep-alive ping while the stream is open. Set `StreamKeepAliveInterval` on the server to change the period. A negative value turns the ping off.

## Server in TypeScript

In v0.58.0 and later, the generated server method receives a `WebrpcStreamWriter` as its third argument and returns `Promise<void>`. Call `await stream.write(event)` for each message, and watch `stream.signal` for client disconnect. Returning closes the stream; throwing a `WebrpcError` sends it as the final frame.

```ts title="server.ts"
const petStore: PetStoreServer<Ctx> = {
	async watchPets(_ctx, _req, stream) {
		for await (const event of pets.subscribe({ signal: stream.signal })) {
			await stream.write(event);
		}
	}
};
```

The server sends a keep-alive ping every 10 seconds by default. Pass `{ streamKeepAliveInterval }` as the fourth argument to `servePetStoreRpc` to change the period in milliseconds, or a negative value to turn it off. Generated TypeScript clients assume pings at least every ~10 seconds (11 s idle timeout), so only raise or disable it when your clients do not enforce that limit. See [Streaming](/docs/generators/typescript#streaming) on the TypeScript page.

JavaScript servers use the same writer and keep-alive settings. The JavaScript and TypeScript clients both expose `onMessage`, `onError`, `abort()` and a `closed` promise. Their idle timeout is 11 seconds. [JavaScript server and client](/docs/generators/javascript#rest-routes-and-output-streams)

## Client in TypeScript

Pass `onMessage` to receive each message. Pass `onError` to handle a failed stream.

```ts title="client.ts"
api.watchPets(
	{},
	{
		onMessage: (event) => render(event),
		onError: (err) => retry(err)
	}
);
```

## Client in Go

Call `Read` in a loop. A read error means the stream ended or failed.

```go title="client.go"
stream, err := api.WatchPets(ctx, proto.WatchPetsRequest{})
if err != nil {
    return err
}
for {
    event, err := stream.Read()
    if err != nil {
        return err // the stream ended or failed
    }
    render(event)
}
```

At a clean end, the Go client returns `ErrWebrpcStreamFinished`. If the connection ends partway through a line, it returns `ErrWebrpcStreamLost` so the caller can distinguish interruption from completion.

## Server and client in Rust

The Rust server gives the method a writer to `send` each message. The Rust client returns a reader that you call `next()` on, which is also a `futures_core::Stream`. The Rust server sends keep-alive lines only when `ServerOptions` has a `KeepAlive`. See [Streams](/docs/generators/rust#streams) on the Rust page.

## Server and client in Python

In v0.58.0 and later, the Python service returns an iterator: a generator, or an async generator for an async service. Each `yield` sends one message. Raise an error to end the stream with it.

```python title="service.py"
class PetStoreService:
    def watch_pets(self, ctx: RequestContext, watch_pets_request: WatchPetsRequest | None) -> Iterator[PetEvent | None]:
        for event in self.pets.subscribe():
            yield event
```

The client method returns a reader. Iterate it, and use `with` to close the connection when you stop early. A message that is a struct is `PetEvent | None`, as for a unary call. Keep-alive lines never appear as messages.

```python title="client.py"
with client.watch_pets(WatchPetsRequest()) as events:
    for event in events:
        if event is not None:
            render(event)
```

The sync call raises an HTTP error, such as a `4xx` before the stream starts, at the call. The async client sends the request on `async with` or on the first pull of `async for`, and raises there. The Python server sends a keep-alive line every 10 seconds while the method waits. Set `stream_keep_alive` on the server to change it, or `None` to turn it off. See [Streams](/docs/generators/python#streams) on the Python page.

## Errors in a stream

If the method returns an error, the server sends a final JSON object with one top-level key, `webrpcError`, whose value is the error envelope. The C# client recognizes that frame even when ordinary messages also contain a nested field named `webrpcError`. Then it closes the stream. Declare the errors the method can throw, as in [Errors](/docs/schema/errors).

## Limits

- Stream methods are POST-only. You cannot give them a REST route. See [REST routes](/docs/schema/rest-routes).
- Stream methods cannot take or return `file`. See [Files](/docs/schema/files).

## Next steps

- Declare the method in [Services and methods](/docs/schema/services-and-methods).
- Declare the errors a stream can send in [Errors](/docs/schema/errors).
