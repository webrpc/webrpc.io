// server.ts — the only code you write
const petStore: PetStoreServer = {
  async getPet(_ctx, { id }) {
    const pet = await db.getPet(id)
    if (!pet) throw new PetNotFoundError()
    return { pet }
  },
  // listPets, createPet, adoptPet, watchPets ...
}

const app = new Hono()
app.all('/v1/*', async (c) =>
  (await servePetStoreRpc(petStore, c, c.req.raw)) ?? c.notFound())

serve({ fetch: app.fetch, port: 8080 })
