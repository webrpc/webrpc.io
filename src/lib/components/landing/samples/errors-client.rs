match api.adopt_pet(&AdoptPetRequest { id }).await {
    Ok(resp) => welcome_home(resp.pet),
    Err(err) if err.is(&WebrpcError::ALREADY_ADOPTED) => show_too_late(),
    Err(err) if err.is(&WebrpcError::PET_NOT_FOUND) => show_not_found(),
    Err(err) => return Err(err.into()),
}