// Static highlighted samples from the design. Rendered with {@html}; never put user input here.

export const hero = {
	ridl: String.raw`<span class="k">name</span> = petstore
<span class="k">version</span> = v1.2.0
<span class="k">basepath</span> = /v1

<span class="k">import</span> <span class="s">"types.ridl"

</span><span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">GetPet</span><span class="d">(GetPetRequest) => (GetPetResponse)</span>
  - <span class="f">ListPets</span><span class="d">(ListPetsRequest) => (ListPetsResponse)</span>
  - <span class="f">AdoptPet</span><span class="d">(AdoptPetRequest) => (AdoptPetResponse)</span>
  - <span class="f">WatchPets</span><span class="d">(WatchPetsRequest) => <span class="k">stream</span> (PetEvent)</span>`,
	types: String.raw`<span class="k">name</span> = types

<span class="c"># A pet looking for a home.
</span><span class="k">struct</span> <span class="t">Pet</span>
  - id: <span class="t">uint64</span>
  - name: <span class="t">string</span>
  - status: <span class="t">PetStatus</span>
  - bornAt?: <span class="t">timestamp</span>   <span class="c"># ? marks an optional field

</span><span class="k">enum</span> <span class="t">PetStatus</span>: <span class="t">string</span>
  - available
  - adopted

<span class="k">struct</span> <span class="t">GetPetRequest</span>
  - id: <span class="t">uint64

</span><span class="k">struct</span> <span class="t">GetPetResponse</span>
  - pet: <span class="t">Pet

</span><span class="k">struct</span> <span class="t">ListPetsRequest</span>
  - status?: <span class="t">PetStatus

</span><span class="k">struct</span> <span class="t">ListPetsResponse</span>
  - pets: <span class="t">[]Pet

</span><span class="k">struct</span> <span class="t">AdoptPetRequest</span>
  - id: <span class="t">uint64

</span><span class="k">struct</span> <span class="t">AdoptPetResponse</span>
  - pet: <span class="t">Pet

</span><span class="k">struct</span> <span class="t">WatchPetsRequest

</span><span class="k">struct</span> <span class="t">PetEvent</span>
  - pet: <span class="t">Pet</span>
  - updatedAt: <span class="t">timestamp

</span><span class="k">error</span> 2000 PetNotFound    <span class="s">"pet not found"</span>       HTTP 404
<span class="k">error</span> 3000 AlreadyAdopted <span class="s">"pet already adopted"</span> HTTP 409`,
	go: String.raw`<span class="c">// petstore.gen.go — generated, do not edit
</span><span class="k">type</span> <span class="t">PetStoreServer</span> <span class="k">interface</span> {
    GetPet(ctx context.Context, req <span class="t">GetPetRequest</span>) (*<span class="t">GetPetResponse</span>, <span class="t">error</span>)
    ListPets(ctx context.Context, req <span class="t">ListPetsRequest</span>) (*<span class="t">ListPetsResponse</span>, <span class="t">error</span>)
    AdoptPet(ctx context.Context, req <span class="t">AdoptPetRequest</span>) (*<span class="t">AdoptPetResponse</span>, <span class="t">error</span>)
    WatchPets(ctx context.Context, req <span class="t">WatchPetsRequest</span>, stream <span class="t">WatchPetsStreamWriter</span>) <span class="t">error</span>
}

<span class="c">// server.go — the only code you write
</span><span class="k">func</span> (s *Server) GetPet(
    ctx context.Context, req proto.<span class="t">GetPetRequest</span>,
) (*proto.<span class="t">GetPetResponse</span>, <span class="t">error</span>) {
    pet, err := s.db.FindPet(ctx, req.Id)
    <span class="k">if</span> err != <span class="k">nil</span> {
        <span class="k">return</span> <span class="k">nil</span>, proto.ErrPetNotFound.WithCause(err)
    }
    <span class="k">return</span> &amp;proto.<span class="t">GetPetResponse</span>{Pet: pet}, <span class="k">nil</span>
}

http.ListenAndServe(<span class="s">":8080"</span>, proto.NewPetStoreServer(&amp;Server{}))`,
	ts: String.raw`<span class="k">import</span> { PetStore, AlreadyAdoptedError } <span class="k">from</span> <span class="s">'./petstore.gen'

</span><span class="k">const</span> api = <span class="k">new</span> <span class="t">PetStore</span>(<span class="s">'https://api.example.com'</span>, fetch)

<span class="k">const</span> { pets } = <span class="k">await</span> api.listPets({ status: <span class="s">'available'</span> })

<span class="k">try</span> {
  <span class="k">const</span> { pet } = <span class="k">await</span> api.adoptPet({ id: pets[0].id })
  console.log(pet.name)   <span class="c">// typed end to end</span>
} <span class="k">catch</span> (err) {
  <span class="k">if</span> (err <span class="k">instanceof</span> <span class="t">AlreadyAdoptedError</span>) {
    showTooLate()
  }
}

api.watchPets({}, {
  onMessage: (event) => render(event.pet),
})`,
	curl: String.raw`<span class="c">$</span> curl https://api.example.com/v1/PetStore/GetPet \
    -H <span class="s">'Content-Type: application/json'</span> \
    -d <span class="s">'{"id": 42}'</span>

{
  <span class="s">"pet"</span>: {
    <span class="s">"id"</span>: 42,
    <span class="s">"name"</span>: <span class="s">"Gopher"</span>,
    <span class="s">"status"</span>: <span class="s">"available"</span>,
    <span class="s">"bornAt"</span>: <span class="s">"2019-02-01T09:30:00.000Z"</span>
  }
}

<span class="c"># No proxy, no binary frames, no special client.
</span><span class="c"># It is HTTP and JSON all the way down.</span>`
};

export const schema = {
	ridl: String.raw`<span class="c"># Typed IDs stay strings on the wire
</span><span class="k">type</span> <span class="t">PetID</span>: <span class="t">string

</span><span class="c"># A pet looking for a home.
</span><span class="k">struct</span> <span class="t">Pet</span>
  - id: <span class="t">PetID</span>
  - name: <span class="t">string</span>
  - status: <span class="t">PetStatus</span>
  - tags: []<span class="t">string</span>
  - traits: <span class="t">map&lt;string,string&gt;</span>
  - bornAt?: <span class="t">timestamp
    </span><span class="m">+ go.tag.db = born_at

</span><span class="k">struct</span> <span class="t">UploadPhotoRequest</span>
  - petId: <span class="t">PetID</span>
  - photo: <span class="t">file

</span><span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">CreatePet</span><span class="d">(CreatePetRequest) => (CreatePetResponse)</span>
  - <span class="f">UploadPhoto</span><span class="d">(UploadPhotoRequest) => (UploadPhotoResponse)</span>
  - <span class="f">DownloadPhoto</span><span class="d">(DownloadPhotoRequest) => (<span class="k">file</span>)</span>
  - <span class="f">WatchPets</span><span class="d">(WatchPetsRequest) => <span class="k">stream</span> (PetEvent)</span>`
};

export const agents = {
	diff: String.raw`  <span class="k">service</span> <span class="f">PetStore</span>
    - <span class="f">GetPet</span><span class="d">(GetPetRequest) => (GetPetResponse)
</span><span class="s">+   - RenamePet(RenamePetRequest) => (RenamePetResponse)
+     + error PetNotFound
+
+ struct RenamePetRequest
+   - id: uint64
+   - name: string
+
+ struct RenamePetResponse
+   - pet: Pet</span>`,
	generated: String.raw`<span class="c">$</span> make generate
proto/petstore.gen.go        <span class="c"># server interface, Go client</span>
web/src/petstore.gen.ts      <span class="c"># typed browser client</span>
mobile/PetStore.gen.kt       <span class="c"># Android client</span>
docs/openapi.gen.yaml        <span class="c"># API reference</span>`
};

export const streaming = {
	schema: String.raw`<span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">WatchPets</span><span class="d">(WatchPetsRequest)
      => <span class="k">stream</span> (PetEvent)</span>`,
	ts: String.raw`api.watchPets({}, {
  onMessage: (event) => render(event.pet),
  onError: (err) => retry(err),
})`,
	goServer: String.raw`<span class="k">func</span> (s *Server) WatchPets(
    ctx context.Context, req proto.<span class="t">WatchPetsRequest</span>,
    stream proto.<span class="t">WatchPetsStreamWriter</span>,
) <span class="t">error</span> {
    <span class="k">for</span> event := <span class="k">range</span> s.pets.Subscribe(ctx) {
        <span class="k">if</span> err := stream.Write(event); err != <span class="k">nil</span> {
            <span class="k">return</span> err
        }
    }
    <span class="k">return</span> <span class="k">nil</span>
}`,
	goClient: String.raw`stream, err := api.WatchPets(ctx, proto.<span class="t">WatchPetsRequest</span>{})
<span class="k">if</span> err != <span class="k">nil</span> {
    <span class="k">return</span> err
}
<span class="k">for</span> {
    event, err := stream.Read()
    <span class="k">if</span> err != <span class="k">nil</span> {
        <span class="k">return</span> err   <span class="c">// the stream ended or failed</span>
    }
    render(event.Pet)
}`,
	cs: String.raw`<span class="k">await foreach</span> (<span class="t">PetEvent</span> ev <span class="k">in</span> api.WatchPetsAsync(
    <span class="k">new</span> <span class="t">WatchPetsRequest</span>(), cancellationToken))
{
    Render(ev.Pet);
}`
};

export const rest = {
	schema: String.raw`<span class="k">basepath</span> = /v1

<span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">GetPet</span><span class="d">(GetPetRequest) => (GetPetResponse)
    </span><span class="k">+ GET</span> /pets/{id}
    <span class="m">+ error PetNotFound</span>
  - <span class="f">ListPets</span><span class="d">(ListPetsRequest) => (ListPetsResponse)
    </span><span class="k">+ GET</span> /pets
  - <span class="f">CreatePet</span><span class="d">(CreatePetRequest) => (CreatePetResponse)
    </span><span class="k">+ POST</span> /pets
    <span class="m">+ success 201</span>
  - <span class="f">AdoptPet</span><span class="d">(AdoptPetRequest) => (AdoptPetResponse)
    </span><span class="k">+ POST</span> /pets/{id}/adopt`,
	calls: String.raw`<span class="c">$</span> curl https://api.example.com/v1/pets/42
{"pet": {"id": 42, "name": "Gopher", "status": "available"}}

<span class="c">$</span> curl <span class="s">'https://api.example.com/v1/pets?status=available'</span>
{"pets": [ ... ]}

<span class="c">$</span> curl -i -X POST https://api.example.com/v1/pets \
    -H <span class="s">'Content-Type: application/json'</span> -d <span class="s">'{"name": "Rex"}'</span>
HTTP/1.1 201 Created

<span class="c">// the TypeScript client call stays the same
</span><span class="k">await</span> api.getPet({ id: 42 })   <span class="c">// GET /v1/pets/42</span>`
};

export const errors = {
	schema: String.raw`<span class="k">error</span> 1000 Unauthorized   <span class="s">"unauthorized"</span>    HTTP 401
<span class="k">error</span> 2000 PetNotFound    <span class="s">"pet not found"</span>   HTTP 404
<span class="k">error</span> 3000 AlreadyAdopted <span class="s">"already adopted"</span> HTTP 409

<span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">AdoptPet</span><span class="d">(AdoptPetRequest) => (AdoptPetResponse)
    </span><span class="m">+ error PetNotFound|AlreadyAdopted</span>`,
	go: String.raw`<span class="k">func</span> (s *Server) AdoptPet(
    ctx context.Context, req proto.<span class="t">AdoptPetRequest</span>,
) (*proto.<span class="t">AdoptPetResponse</span>, <span class="t">error</span>) {
    pet, err := s.db.FindPet(ctx, req.Id)
    <span class="k">if</span> err != <span class="k">nil</span> {
        <span class="k">return</span> <span class="k">nil</span>, proto.ErrPetNotFound.WithCause(err)
    }
    <span class="k">if</span> pet.HasOwner() {
        <span class="k">return</span> <span class="k">nil</span>, proto.ErrAlreadyAdopted
    }
    <span class="c">// ...</span>
}`,
	ts: String.raw`<span class="k">try</span> {
  <span class="k">const</span> { pet } = <span class="k">await</span> api.adoptPet({ id })
  welcomeHome(pet)
} <span class="k">catch</span> (err) {
  <span class="k">if</span> (err <span class="k">instanceof</span> <span class="t">AlreadyAdoptedError</span>) {
    showTooLate()
  } <span class="k">else if</span> (err <span class="k">instanceof</span> <span class="t">PetNotFoundError</span>) {
    showNotFound()
  } <span class="k">else</span> {
    <span class="k">throw</span> err
  }
}`,
	wire: String.raw`HTTP/1.1 409 Conflict
Content-Type: application/json

{
  <span class="s">"error"</span>: <span class="s">"AlreadyAdopted"</span>,
  <span class="s">"code"</span>: 3000,
  <span class="s">"msg"</span>: <span class="s">"already adopted"</span>,
  <span class="s">"status"</span>: 409
}`
};

export const files = {
	schema: String.raw`<span class="k">struct</span> <span class="t">UploadPhotoRequest</span>
  - petId: <span class="t">PetID</span>
  - photo: <span class="k">file

</span><span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">UploadPhoto</span><span class="d">(UploadPhotoRequest) => (UploadPhotoResponse)</span>
  - <span class="f">DownloadPhoto</span><span class="d">(DownloadPhotoRequest) => (<span class="k">file</span>)
    </span><span class="m">+ error PetNotFound</span>`,
	browser: String.raw`<span class="c">// upload straight from a file input
</span><span class="k">await</span> api.uploadPhoto({ petId, photo: input.files[0] })

<span class="c">// download as a stream, with name, type and size
</span><span class="k">const</span> photo = <span class="k">await</span> api.downloadPhoto({ petId })
img.src = URL.createObjectURL(<span class="k">await</span> <span class="k">new</span> Response(photo.body).blob())`,
	goServer: String.raw`<span class="k">func</span> (s *Server) DownloadPhoto(
    ctx context.Context, req proto.<span class="t">DownloadPhotoRequest</span>,
) (*proto.<span class="t">WebrpcFile</span>, <span class="t">error</span>) {
    f, info, err := s.store.Open(ctx, req.PetId)
    <span class="k">if</span> err != <span class="k">nil</span> {
        <span class="k">return</span> <span class="k">nil</span>, proto.ErrPetNotFound.WithCause(err)
    }
    <span class="k">return</span> &amp;proto.<span class="t">WebrpcFile</span>{
        Name: info.Name, ContentType: info.Type,
        Size: info.Size, Body: f,
    }, <span class="k">nil</span>
}`
};

export const tree = String.raw`schema/
  main.ridl          <span class="c"># server root, imports every app</span>
  errors.ridl        <span class="c"># shared errors, then one range per service</span>
  app/
    web.ridl         <span class="c"># what the web app may call</span>
    admin.ridl       <span class="c"># what the back office may call</span>
  service/
    pets.ridl
    adoptions.ridl
    shelters.ridl
  model/
    ids.ridl         <span class="c"># typed IDs</span>
    page.ridl        <span class="c"># shared pagination</span>
    pet.ridl`;

export const petsRidl = String.raw`<span class="k">import</span> <span class="s">"../model/ids.ridl"</span>
  - PetID
<span class="k">import</span> <span class="s">"../model/page.ridl"
</span><span class="k">import</span> <span class="s">"../model/pet.ridl"

</span><span class="k">service</span> <span class="f">Pets</span>
  - <span class="f">List</span><span class="d">(ListPetsRequest) => (ListPetsResponse)
    </span><span class="m">+ @access = public</span>
  - <span class="f">Adopt</span><span class="d">(AdoptPetRequest) => (AdoptPetResponse)
    </span><span class="m">+ @access = user
    </span><span class="m">+ error PetNotFound|AlreadyAdopted

</span><span class="k">struct</span> <span class="t">ListPetsRequest</span>
  - status?: <span class="t">PetStatus</span>
  - page?: <span class="t">Page</span>`;

export const openapi = {
	ridl: String.raw`<span class="k">struct</span> <span class="t">GetPetRequest</span>
  - id: <span class="t">uint64

</span><span class="k">struct</span> <span class="t">GetPetResponse</span>
  - pet: <span class="t">Pet

</span><span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">GetPet</span><span class="d">(GetPetRequest) => (GetPetResponse)
    </span><span class="m">+ error PetNotFound</span>`,
	yaml: String.raw`<span class="k">openapi</span>: 3.0.0
<span class="k">info</span>:
  <span class="k">title</span>: Petstore API
  <span class="k">version</span>: v1.2.0
<span class="k">paths</span>:
  /v1/PetStore/GetPet:
    <span class="k">post</span>:
      <span class="k">operationId</span>: PetStore-GetPet
      <span class="k">requestBody</span>:
        <span class="k">content</span>:
          application/json:
            <span class="k">schema</span>:
              <span class="k">$ref</span>: <span class="s">'#/components/schemas/GetPetRequest'
      </span><span class="k">responses</span>:
        <span class="s">'200'</span>:
          <span class="k">description</span>: OK
          <span class="k">content</span>:
            application/json:
              <span class="k">schema</span>:
                <span class="k">$ref</span>: <span class="s">'#/components/schemas/GetPetResponse'
        </span><span class="s">'404'</span>:
          <span class="k">description</span>: pet not found
          <span class="k">content</span>:
            application/json:
              <span class="k">schema</span>:
                <span class="k">$ref</span>: <span class="s">'#/components/schemas/ErrorPetNotFound'
</span><span class="k">components</span>:
  <span class="k">schemas</span>:
    <span class="k">Pet</span>:
      <span class="k">type</span>: object
      <span class="k">required</span>: [id, name, status]
      <span class="k">properties</span>:
        <span class="k">id</span>:
          <span class="k">type</span>: number
        <span class="k">name</span>:
          <span class="k">type</span>: string
        <span class="k">status</span>:
          <span class="k">$ref</span>: <span class="s">'#/components/schemas/PetStatus'
        </span><span class="k">bornAt</span>:
          <span class="k">type</span>: string
          <span class="k">format</span>: date-time
    <span class="c"># ...and the request, response, enum and error schemas</span>`
};

export const mount = {
	chi: String.raw`<span class="k">import</span> (
    <span class="s">"github.com/go-chi/chi/v5"
    </span><span class="s">"github.com/go-chi/chi/v5/middleware"
    </span><span class="s">"github.com/go-chi/httprate"</span>
)

r := chi.NewRouter()
r.Use(middleware.RequestID)
r.Use(httprate.LimitByIP(100, time.Minute))
r.Use(auth.Verify)

<span class="c">// the REST API you already run</span>
r.Get(<span class="s">"/healthz"</span>, healthz)
r.Mount(<span class="s">"/api"</span>, legacyAPI)

<span class="c">// webrpc, same router, same middleware</span>
r.Handle(<span class="s">"/v1/*"</span>, proto.NewPetStoreServer(&amp;Server{}))

http.ListenAndServe(<span class="s">":8080"</span>, r)`,
	std: String.raw`<span class="k">import</span> <span class="s">"net/http"</span>

mux := http.NewServeMux()

<span class="c">// the REST API you already run</span>
mux.HandleFunc(<span class="s">"GET /healthz"</span>, healthz)
mux.Handle(<span class="s">"/api/"</span>, legacyAPI)

<span class="c">// webrpc, same mux</span>
mux.Handle(<span class="s">"/v1/"</span>, proto.NewPetStoreServer(&amp;Server{}))

<span class="c">// one middleware chain around everything</span>
handler := requestID(rateLimit(authVerify(mux)))

http.ListenAndServe(<span class="s">":8080"</span>, handler)`
};

export const production = {
	annotations: String.raw`<span class="k">service</span> <span class="f">PetStore</span>
  - <span class="f">AdoptPet</span><span class="d">(AdoptPetRequest) => (AdoptPetResponse)
    </span><span class="k">+ @auth</span> = user
    <span class="k">+ @ratelimit</span> = 10/min
  - <span class="f">FindPet</span><span class="d">(FindPetRequest) => (FindPetResponse)
    </span><span class="k">+ @deprecated</span> = <span class="s">"Use ListPets instead."</span>`,
	header: String.raw`POST /v1/PetStore/AdoptPet HTTP/1.1
Content-Type: application/json
<span class="k">Webrpc</span>: webrpc@v0.47.0;gen-typescript@v0.31.0;petstore@v1.2.0

<span class="c">// count callers by schema version, server side</span>
v, _ := proto.VersionFromHeader(r.Header)
metrics.Inc(<span class="s">"rpc_calls"</span>, v.SchemaVersion, v.CodeGenName)`,
	hooks: String.raw`rpc := proto.NewPetStoreServer(&amp;Server{})

rpc.OnRequest = <span class="k">func</span>(w http.ResponseWriter, r *http.Request) <span class="t">error</span> {
    m, ok := proto.MethodCtx(r.Context())
    <span class="k">if</span> !ok {
        <span class="k">return</span> <span class="k">nil</span>
    }
    <span class="k">if</span> m.Annotation(<span class="s">"auth"</span>) == <span class="s">"user"</span> &amp;&amp; !signedIn(r) {
        <span class="k">return</span> proto.ErrUnauthorized
    }
    <span class="k">if</span> m.HasAnnotation(<span class="s">"deprecated"</span>) {
        w.Header().Set(<span class="s">"Deprecation"</span>, <span class="s">"true"</span>)
        w.Header().Set(<span class="s">"Sunset"</span>, sunsetDate)
    }
    <span class="k">return</span> <span class="k">nil</span>
}

rpc.OnError = <span class="k">func</span>(r *http.Request, err *proto.<span class="t">WebRPCError</span>) {
    <span class="c">// one place for logging and alerting</span>
    slog.Error(<span class="s">"rpc failed"</span>, <span class="s">"error"</span>, err.Name, <span class="s">"path"</span>, r.URL.Path)
}`
};

export const generatorTemplate = `{{- define "main" -}}
# {{ .SchemaName }} {{ .SchemaVersion }}

{{ range .Services -}}
## {{ .Name }}
{{ range .Methods }}
- {{ .Name }}
{{- end }}
{{ end }}
{{- end -}}`;

export const generatorCli = String.raw`<span class="c"># built in, pinned to a version if you like</span>
webrpc-gen -schema=api.ridl -target=golang
webrpc-gen -schema=api.ridl -target=typescript@v0.31.0

<span class="c"># any Git repository, your fork included</span>
webrpc-gen -schema=api.ridl \
    -target=github.com/acme/gen-rust@v0.3.0

<span class="c"># a folder on disk</span>
webrpc-gen -schema=api.ridl \
    -target=./templates/validators`;

export const timing = String.raw`<span class="c">$</span> time webrpc-gen -schema=api.ridl -target=golang \
    -pkg=proto -server -client -out=proto/api.gen.go

real    0m0.21s`;
