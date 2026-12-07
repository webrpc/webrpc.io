const petStore: PetStoreServer<Ctx> = {
  async watchPets(_ctx, _req, stream) {
    for await (const event of pets.subscribe({ signal: stream.signal })) {
      await stream.write(event)
    }
  },
}