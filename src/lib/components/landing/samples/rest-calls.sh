$ curl https://api.example.com/v1/pets/42
{"pet": {"id": 42, "name": "Gopher", "status": "available"}}

$ curl 'https://api.example.com/v1/pets?status=available'
{"pets": [ ... ]}

$ curl -i -X POST https://api.example.com/v1/pets \
    -H 'Content-Type: application/json' -d '{"name": "Rex"}'
HTTP/1.1 201 Created

// the TypeScript client call stays the same
await api.getPet({ id: 42 })   // GET /v1/pets/42