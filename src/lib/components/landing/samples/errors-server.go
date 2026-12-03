func (s *Server) AdoptPet(
    ctx context.Context, req proto.AdoptPetRequest,
) (*proto.AdoptPetResponse, error) {
    pet, err := s.db.GetPet(ctx, req.Id)
    if err != nil {
        return nil, proto.ErrPetNotFound.WithCause(err)
    }
    if pet.HasOwner() {
        return nil, proto.ErrAlreadyAdopted
    }
    // ...
}