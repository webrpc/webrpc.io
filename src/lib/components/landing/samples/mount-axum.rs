use axum::{Router, middleware, routing::get};

let app = Router::new()
    // the REST API you already run
    .route("/healthz", get(healthz))
    .nest("/api", legacy_api)
    // webrpc, same router, same middleware
    .route_service("/v1/PetStore/{*method}", PetStoreServer::new(Server::default()))
    .layer(middleware::from_fn(auth_verify));

let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await?;
axum::serve(listener, app).await?;