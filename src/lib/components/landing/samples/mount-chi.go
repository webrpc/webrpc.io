import (
    "github.com/go-chi/chi/v5"
    "github.com/go-chi/chi/v5/middleware"
    "github.com/go-chi/httprate"
)

r := chi.NewRouter()
r.Use(middleware.RequestID)
r.Use(httprate.LimitByIP(100, time.Minute))
r.Use(auth.Verify)

// the REST API you already run
r.Get("/healthz", healthz)
r.Mount("/api", legacyAPI)

// webrpc, same router, same middleware
r.Handle("/v1/*", proto.NewPetStoreServer(&Server{}))

http.ListenAndServe(":8080", r)