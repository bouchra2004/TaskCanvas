package com.taskcanvas.taskcanvas_backend.security.dto;

import java.util.UUID;

public class AuthResponse {
    private String token;
    private UUID utilisateurId;
    private String nom;
    private String email;

    public AuthResponse(String token, UUID utilisateurId, String nom, String email) {
        this.token = token;
        this.utilisateurId = utilisateurId;
        this.nom = nom;
        this.email = email;
    }

    public String getToken() { return token; }
    public UUID getUtilisateurId() { return utilisateurId; }
    public String getNom() { return nom; }
    public String getEmail() { return email; }
}