// upload straight from a file input
await api.uploadPhoto({ petId, photo: input.files[0] })

// download as a stream, with name, type and size
const photo = await api.downloadPhoto({ petId })
img.src = URL.createObjectURL(await new Response(photo.body).blob())