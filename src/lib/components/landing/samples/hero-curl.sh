$ curl https://api.example.com/v1/PetStore/GetPet \
    -H 'Content-Type: application/json' \
    -d '{"id": 42}'

{
  "pet": {
    "id": 42,
    "name": "Gopher",
    "status": "available",
    "bornAt": "2019-02-01T09:30:00.000Z"
  }
}

# No proxy, no binary frames, no special client.
# It is HTTP and JSON all the way down.