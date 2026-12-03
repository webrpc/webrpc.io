api.watchPets({}, {
  onMessage: (event) => render(event.pet),
  onError: (err) => retry(err),
})