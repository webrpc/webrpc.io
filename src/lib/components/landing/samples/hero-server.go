// petstore.gen.go — generated, do not edit
type PetStoreServer interface {
    GetPet(ctx context.Context, req GetPetRequest) (*GetPetResponse, error)
    ListPets(ctx context.Context, req ListPetsRequest) (*ListPetsResponse, error)
    CreatePet(ctx context.Context, req CreatePetRequest) (*CreatePetResponse, error)
    AdoptPet(ctx context.Context, req AdoptPetRequest) (*AdoptPetResponse, error)
    WatchPets(ctx context.Context, req WatchPetsRequest, stream WatchPetsStreamWriter) error
}

// server.go — the only code you write
func (s *Server) GetPet(
    ctx context.Context, req proto.GetPetRequest,
) (*proto.GetPetResponse, error) {
    pet, err := s.db.GetPet(ctx, req.Id)
    if err != nil {
        return nil, proto.ErrPetNotFound.WithCause(err)
    }
    return &proto.GetPetResponse{Pet: pet}, nil
}

http.ListenAndServe(":8080", proto.NewPetStoreServer(&Server{}))