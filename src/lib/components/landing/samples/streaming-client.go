stream, err := api.WatchPets(ctx, proto.WatchPetsRequest{})
if err != nil {
    return err
}
for {
    event, err := stream.Read()
    if err != nil {
        return err   // the stream ended or failed
    }
    render(event.Pet)
}