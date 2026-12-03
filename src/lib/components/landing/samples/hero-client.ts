import { PetStore, AlreadyAdoptedError } from './petstore.gen'

const api = new PetStore('https://api.example.com', fetch)

const { pets } = await api.listPets({ status: 'available' })

try {
  const { pet } = await api.adoptPet({ id: pets[0].id })
  console.log(pet.name)   // typed end to end
} catch (err) {
  if (err instanceof AlreadyAdoptedError) {
    showTooLate()
  }
}

api.watchPets({}, {
  onMessage: (event) => render(event.pet),
})