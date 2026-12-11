---
title: Files
description: Upload and download files with the file type. Uploads go as multipart form data next to the JSON fields. Downloads go as the raw response body.
---

## Declare a file

Use the `file` type in a request struct to upload a file. Give a method a single `file` output to download one.

```ridl title="pets.ridl"
struct UploadPhotoRequest
  - petId: uint64
  - photo: file

service PetStore
  - UploadPhoto(UploadPhotoRequest) => (UploadPhotoResponse)
  - DownloadPhoto(DownloadPhotoRequest) => (file)
    + error PetNotFound
```

## Where file can go

- A method input argument, such as `photo: file`.
- A top-level field of a struct used as a method input, such as `photo` above.
- A method output, but only as its single output.

> [!NOTE]
> `file` and `[]file` are not allowed in nested structs, maps, aliases or streaming methods.

## Upload

The generated client sends an upload as `multipart/form-data`. The JSON fields go in a `json` part. Each file goes in its own part.

```ts title="browser.ts"
await api.uploadPhoto({ petId, photo: input.files[0] });
```

The Go server reads the parts in the order they arrive. Read each file body in the order the files appear in the method arguments. Reading one file skips past the files before it, and those files then return an error.

Each file field needs its own multipart part name. Parts use the schema wire name. A struct field marked `+ json = -` or `+ go.tag.json = -` is never sent or bound as a file part. The JavaScript and TypeScript servers accept at most one metadata part named `json`, and it must be text. Reserve that name when choosing file part names. Send repeated file parts only for a list field. These servers cap multipart bodies at 32 MiB by default. Set `maxUploadSize` in the options passed to `serve<Service>Rpc`.

The Go server caps upload bodies at 32 MiB by default. Set `MaxUploadSize` on the server to change the cap.

The Rust server caps the whole request body at 32 MiB by default. Set `max_body_size` in `ServerOptions` to change the cap. See [Files](/docs/generators/rust#files) on the Rust page.

The Python server (v0.58.0 and later) caps the whole request body at 32 MiB by default. Set `max_body_size` on the server to change the cap. See [Files](/docs/generators/python#files) on the Python page.

## Download

A download method returns the file as the raw response body. The client gets the file name, the content type, the size and a body reader.

```ts title="browser.ts"
const photo = await api.downloadPhoto({ petId });
img.src = URL.createObjectURL(await new Response(photo.body).blob());
```

Return the file from Go with `WebrpcFile`.

```go title="server.go"
func (s *Server) DownloadPhoto(
    ctx context.Context, req proto.DownloadPhotoRequest,
) (*proto.WebrpcFile, error) {
    f, info, err := s.store.Open(ctx, req.PetId)
    if err != nil {
        return nil, proto.ErrPetNotFound.WithCause(err)
    }
    return &proto.WebrpcFile{
        Name: info.Name, ContentType: info.Type,
        Size: info.Size, Body: f,
    }, nil
}
```

Errors stay typed on a file method. A file method can still list `+ error` lines.

## Limits

- File methods keep the default RPC path. You cannot give them a REST route. See [REST routes](/docs/schema/rest-routes).
- File methods cannot stream. See [Streaming](/docs/schema/streaming).

## Next steps

- Declare the method in [Services and methods](/docs/schema/services-and-methods).
- Read the rules for each type in [Types](/docs/schema/types).
