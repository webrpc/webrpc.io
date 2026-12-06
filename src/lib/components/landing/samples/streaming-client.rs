let mut stream = api.watch_pets(&WatchPetsRequest::default()).await?;
while let Some(event) = stream.next().await {
    let event = event?;   // the stream failed
    render(event.pet);
}