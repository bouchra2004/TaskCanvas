package com.taskcanvas.taskcanvas_backend.utilisateur;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, UUID> {
    Optional<Utilisateur> findByEmail(String email); // Spring va générer la requête SQL tout seul !
}