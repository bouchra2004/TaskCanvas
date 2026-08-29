package com.taskcanvas.taskcanvas_backend.security;

import com.taskcanvas.taskcanvas_backend.security.dto.*;
import com.taskcanvas.taskcanvas_backend.utilisateur.Utilisateur;
import com.taskcanvas.taskcanvas_backend.utilisateur.UtilisateurRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UtilisateurRepository utilisateurRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest requete) {
        if (utilisateurRepository.findAll().stream()
                .anyMatch(u -> u.getEmail().equalsIgnoreCase(requete.getEmail()))) {
            return ResponseEntity.status(409).body("Un compte existe déjà avec cet email");
        }

        Utilisateur utilisateur = new Utilisateur();
        utilisateur.setNom(requete.getNom());
        utilisateur.setEmail(requete.getEmail());
        utilisateur.setMotDePasseHash(passwordEncoder.encode(requete.getMotDePasse()));
        utilisateur.setDateCreation(LocalDateTime.now());

        Utilisateur sauvegarde = utilisateurRepository.save(utilisateur);

        String token = jwtService.genererToken(sauvegarde.getId(), sauvegarde.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, sauvegarde.getId(), sauvegarde.getNom(), sauvegarde.getEmail()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest requete) {
        Utilisateur utilisateur = utilisateurRepository.findAll().stream()
                .filter(u -> u.getEmail().equalsIgnoreCase(requete.getEmail()))
                .findFirst()
                .orElse(null);

        if (utilisateur == null || !passwordEncoder.matches(requete.getMotDePasse(), utilisateur.getMotDePasseHash())) {
            return ResponseEntity.status(401).body("Email ou mot de passe incorrect");
        }

        String token = jwtService.genererToken(utilisateur.getId(), utilisateur.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, utilisateur.getId(), utilisateur.getNom(), utilisateur.getEmail()));
    }
}