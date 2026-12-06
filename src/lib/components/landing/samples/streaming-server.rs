async fn watch_pets(
    &self, _ctx: &RequestContext, _req: WatchPetsRequest,
    mut stream: PetStoreWatchPetsWriter,
) -> Result<(), WebrpcError> {
    let mut events = self.pets.subscribe();
    while let Some(event) = events.recv().await {
        stream.send(&event).await?;
    }
    Ok(())
}