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