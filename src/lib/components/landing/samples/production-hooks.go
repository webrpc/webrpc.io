rpc := proto.NewPetStoreServer(&Server{})

rpc.OnRequest = func(w http.ResponseWriter, r *http.Request) error {
    m, ok := proto.MethodCtx(r.Context())
    if !ok {
        return nil
    }
    if m.Annotation("auth") == "user" && !signedIn(r) {
        return proto.ErrUnauthorized
    }
    if m.HasAnnotation("deprecated") {
        w.Header().Set("Deprecation", "true")
        w.Header().Set("Sunset", sunsetDate)
    }
    return nil
}

rpc.OnError = func(r *http.Request, err *proto.WebRPCError) {
    // one place for logging and alerting
    slog.Error("rpc failed", "error", err.Name, "path", r.URL.Path)
}