---
title: Errors
description: Declare every error your API can return in the schema. webrpc generates a typed error for each one in every target language and maps it to an HTTP status.
---

## Declaring errors

An error has a unique code, a name, a message and an HTTP status. The status defaults to 400 when omitted.

```ridl title="errors.ridl"
# Shared by every service: auth and infrastructure
error 1000 Unauthorized       "unauthorized"       HTTP 401
error 1001 RateLimited        "rate limit exceeded" HTTP 429
error 1002 GeoBlocked         "blocked region"     HTTP 403
error 1003 ServiceUnavailable "service unavailable" HTTP 503

# Pets
error 2000 PetNotFound        "pet not found"      HTTP 404
error 2001 InvalidName        "invalid pet name"

# Adoptions
error 3000 AlreadyAdopted     "already adopted"    HTTP 409
```

> [!TIP]
> Namespace error codes by service or business area, one range each, such as 2xxx for pets and 3xxx for adoptions. Keep common and infrastructure errors (auth, rate limits, geoblocking, 502s and 503s) in one shared range that every service reuses.

## Errors per method

List the errors a method can throw with `+ error` lines under it. Names must match a declared error.

```ridl title="pets.ridl"
service PetStore
  - AdoptPet(AdoptPetRequest) => (AdoptPetResponse)
    + error PetNotFound|AlreadyAdopted
```

## On the wire

Errors travel as a small JSON envelope with the declared HTTP status.

```http title="response.http"
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": "AlreadyAdopted",
  "code": 3000,
  "msg": "already adopted",
  "status": 409
}
```

## Response excerpts in client errors

When the TypeScript, JavaScript, C#, Kotlin or Swift client includes response text in a decoding error’s `cause`, text of up to 200 Unicode code points appears in full. For longer text, the client includes the first 200 code points followed by `… (N chars)`, where `N` is the original total. For example, a malformed 1,834-character response gets the suffix `… (1834 chars)`. The rule also applies to bad stream lines or bigint values where the client quotes them.

Go, Rust, Python and Kotlin apply the same 200-code-point rule to the decoder’s own diagnostic when it appears in a generated error cause. For example, a decoder can quote a long invalid timestamp or enum value. The total in the suffix then counts the decoder message. Go preserves the underlying decoder error for `errors.Is` and `errors.As`. Its server also shortens decoder messages in bad requests and offending values in REST path and query errors. In Python, when the diagnostic is shortened, the original exception remains available through `__context__` and is suppressed in the normal traceback.

Server-supplied error causes pass through in full. In TypeScript and JavaScript, a JSON parser’s own diagnostic can also quote input separately from the excerpt. Treat causes as potentially sensitive when sending them to logs or telemetry.

## Go

Return the generated value. Attach the underlying cause with `WithCause` instead of wrapping with `fmt.Errorf`.

```go title="adopt.go"
if pet.HasOwner() {
    return nil, proto.ErrAlreadyAdopted
}
if err := s.db.Save(ctx, pet); err != nil {
    return nil, proto.ErrWebrpcInternalError.WithCause(err)
}
```

## TypeScript

The JavaScript client uses the same error classes. Catch a declared error by its class and use `message`, `code` and `status` to inspect it.

```ts title="client.ts"
try {
	await api.adoptPet({ id });
} catch (err) {
	if (err instanceof AlreadyAdoptedError) showTooLate();
	else throw err;
}
```

For a failed HTTP response, the numeric error code selects the generated class. An unfamiliar numeric code gives the base `WebrpcError`; an error object without a numeric code gives `WebrpcEndpointError`. A numeric `status` in the body takes precedence; otherwise `err.status` is the HTTP status. A proxy that answers with HTML gives `WebrpcBadResponseError`, while a failed fetch gives `WebrpcRequestFailedError`. A caller aborting a unary request receives the abort reason. Stream callbacks have their own [error handling](/docs/generators/typescript#streaming).

## Rust

Return the generated constant, such as `WebrpcError::ALREADY_ADOPTED`. Attach the underlying cause with `with_cause`.

```rust title="adopt.rs"
if pet.status == PetStatus::Adopted {
    return Err(WebrpcError::ALREADY_ADOPTED);
}
self.db.save(&pet).await.map_err(|err| WebrpcError::WEBRPC_INTERNAL_ERROR.with_cause(err))?;
```

On the client, compare an error with `is`, or match on `err.kind()`, a `WebrpcErrorKind` enum.

```rust title="client.rs"
match api.adopt_pet(&AdoptPetRequest { id }).await {
    Ok(resp) => welcome_home(resp.pet),
    Err(err) if err.is(&WebrpcError::ALREADY_ADOPTED) => show_too_late(),
    Err(err) => return Err(err.into()),
}
```

## Python

Raise the generated class, such as `AlreadyAdopted`. Its argument, the cause, goes to the client, so log internal details on the server instead.

```python title="adopt.py"
import logging

if pet.status == PetStatus.Adopted:
    raise AlreadyAdopted()
try:
    self.db.save(pet)
except DatabaseError as err:
    logging.exception("saving pet %s", pet.id)
    raise WebrpcInternalError() from err
```

On the client, catch the class.

```python title="client.py"
try:
    resp = api.adopt_pet(AdoptPetRequest(id=pet_id))
except AlreadyAdopted:
    show_too_late()
```

## Built-in errors

webrpc reserves zero and negative codes for transport errors.

| Code | Name                   | HTTP |
| ---- | ---------------------- | ---- |
| 0    | `WebrpcEndpoint`       | 400  |
| -1   | `WebrpcRequestFailed`  | 400  |
| -2   | `WebrpcBadRoute`       | 404  |
| -3   | `WebrpcBadMethod`      | 405  |
| -4   | `WebrpcBadRequest`     | 400  |
| -5   | `WebrpcBadResponse`    | 500  |
| -6   | `WebrpcServerPanic`    | 500  |
| -7   | `WebrpcInternalError`  | 500  |
| -8   | `WebrpcClientAborted`  | 499  |
| -9   | `WebrpcStreamLost`     | 400  |
| -10  | `WebrpcStreamFinished` | 200  |
