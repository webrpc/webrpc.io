try {
  const { pet } = await api.adoptPet({ id })
  welcomeHome(pet)
} catch (err) {
  if (err instanceof AlreadyAdoptedError) {
    showTooLate()
  } else if (err instanceof PetNotFoundError) {
    showNotFound()
  } else {
    throw err
  }
}