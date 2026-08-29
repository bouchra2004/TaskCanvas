package com.taskcanvas.taskcanvas_backend.security;

import com.taskcanvas.taskcanvas_backend.security.dto.LoginRequest;
import com.taskcanvas.taskcanvas_backend.security.dto.RegisterRequest;
import com.taskcanvas.taskcanvas_backend.utilisateur.Utilisateur;
import com.taskcanvas.taskcanvas_backend.utilisateur.UtilisateurRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UtilisateurRepository utilisateurRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthController authController;

    private Utilisateur utilisateurExistant;

    @BeforeEach
    void setUp() {
        utilisateurExistant = new Utilisateur();
        utilisateurExistant.setId(UUID.randomUUID());
        utilisateurExistant.setNom("Bou Test");
        utilisateurExistant.setEmail("bou@taskcanvas.com");
        utilisateurExistant.setMotDePasseHash("hash_simule_en_base");
        utilisateurExistant.setDateCreation(LocalDateTime.now());
    }

    @Test
    void register_doitCreerUnUtilisateur_quandEmailNonExistant() {
        // Arrange
        RegisterRequest requete = new RegisterRequest();
        requete.setNom("Nouveau Utilisateur");
        requete.setEmail("nouveau@taskcanvas.com");
        requete.setMotDePasse("motdepasse123");

        when(utilisateurRepository.findAll()).thenReturn(List.of()); // aucun utilisateur existant
        when(passwordEncoder.encode("motdepasse123")).thenReturn("hash_encode");
        when(utilisateurRepository.save(any(Utilisateur.class))).thenAnswer(invocation -> {
            Utilisateur u = invocation.getArgument(0);
            u.setId(UUID.randomUUID()); // simule la génération d'id par la base
            return u;
        });
        when(jwtService.genererToken(any(UUID.class), anyString())).thenReturn("faux-token-jwt");

        // Act
        ResponseEntity<?> reponse = authController.register(requete);

        // Assert
        assertEquals(200, reponse.getStatusCode().value());
        verify(utilisateurRepository, times(1)).save(any(Utilisateur.class));
        verify(passwordEncoder, times(1)).encode("motdepasse123");
    }

    @Test
    void register_doitRefuser_quandEmailDejaUtilise() {
        // Arrange
        RegisterRequest requete = new RegisterRequest();
        requete.setNom("Quelqu'un");
        requete.setEmail("bou@taskcanvas.com"); // même email que utilisateurExistant
        requete.setMotDePasse("motdepasse123");

        when(utilisateurRepository.findAll()).thenReturn(List.of(utilisateurExistant));

        // Act
        ResponseEntity<?> reponse = authController.register(requete);

        // Assert
        assertEquals(409, reponse.getStatusCode().value());
        verify(utilisateurRepository, never()).save(any(Utilisateur.class));
    }

    @Test
    void login_doitReussir_quandIdentifiantsCorrects() {
        // Arrange
        LoginRequest requete = new LoginRequest();
        requete.setEmail("bou@taskcanvas.com");
        requete.setMotDePasse("bonMotDePasse");

        when(utilisateurRepository.findAll()).thenReturn(List.of(utilisateurExistant));
        when(passwordEncoder.matches("bonMotDePasse", "hash_simule_en_base")).thenReturn(true);
        when(jwtService.genererToken(any(UUID.class), anyString())).thenReturn("faux-token-jwt");

        // Act
        ResponseEntity<?> reponse = authController.login(requete);

        // Assert
        assertEquals(200, reponse.getStatusCode().value());
    }

    @Test
    void login_doitEchouer_quandMotDePasseIncorrect() {
        // Arrange
        LoginRequest requete = new LoginRequest();
        requete.setEmail("bou@taskcanvas.com");
        requete.setMotDePasse("mauvaisMotDePasse");

        when(utilisateurRepository.findAll()).thenReturn(List.of(utilisateurExistant));
        when(passwordEncoder.matches("mauvaisMotDePasse", "hash_simule_en_base")).thenReturn(false);

        // Act
        ResponseEntity<?> reponse = authController.login(requete);

        // Assert
        assertEquals(401, reponse.getStatusCode().value());
        verify(jwtService, never()).genererToken(any(), any());
    }

    @Test
    void login_doitEchouer_quandEmailInconnu() {
        // Arrange
        LoginRequest requete = new LoginRequest();
        requete.setEmail("inconnu@taskcanvas.com");
        requete.setMotDePasse("peuImporte");

        when(utilisateurRepository.findAll()).thenReturn(List.of()); // aucun utilisateur en base

        // Act
        ResponseEntity<?> reponse = authController.login(requete);

        // Assert
        assertEquals(401, reponse.getStatusCode().value());
    }
}