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