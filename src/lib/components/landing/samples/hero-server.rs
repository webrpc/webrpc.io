// server.rs — the only code you write
impl PetStore for Server {
    async fn get_pet(
        &self, _ctx: &RequestContext, req: GetPetRequest,
    ) -> Result<GetPetResponse, WebrpcError> {
        let pet = self.db.get_pet(&req.id).await
            .map_err(|err| WebrpcError::PET_NOT_FOUND.with_cause(err))?;
        Ok(GetPetResponse { pet })
    }
    // list_pets, create_pet, adopt_pet, watch_pets ...
}

let server = PetStoreServer::new(Server::default());
let app = axum::Router::new().route_service("/v1/PetStore/{*method}", server);
axum::serve(TcpListener::bind("0.0.0.0:8080").await?, app).await?;