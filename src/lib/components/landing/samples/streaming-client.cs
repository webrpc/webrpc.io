await foreach (PetEvent ev in api.WatchPetsAsync(
    new WatchPetsRequest(), cancellationToken))
{
    Render(ev.Pet);
}