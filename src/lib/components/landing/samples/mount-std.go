import "net/http"

mux := http.NewServeMux()

// the REST API you already run
mux.HandleFunc("GET /healthz", healthz)
mux.Handle("/api/", legacyAPI)

// webrpc, same mux
mux.Handle("/v1/", proto.NewPetStoreServer(&Server{}))

// one middleware chain around everything
handler := requestID(rateLimit(authVerify(mux)))

http.ListenAndServe(":8080", handler)