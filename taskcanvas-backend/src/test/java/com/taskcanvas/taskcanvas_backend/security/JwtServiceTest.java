package com.taskcanvas.taskcanvas_backend.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        // JwtService attend normalement ces valeurs via @Value (injectées par Spring au runtime).
        // En test unitaire pur, Spring ne tourne pas, donc on les injecte manuellement.
        ReflectionTestUtils.setField(jwtService, "secret", "cle-de-test-suffisamment-longue-pour-hmac-sha256");
        ReflectionTestUtils.setField(jwtService, "expirationMs", 3600000L); // 1 heure
    }

    @Test
    void genererToken_doitProduireUnTokenNonVide() {
        // Arrange
        UUID utilisateurId = UUID.randomUUID();
        String email = "test@taskcanvas.com";

        // Act
        String token = jwtService.genererToken(utilisateurId, email);

        // Assert
        assertNotNull(token);
        assertFalse(token.isEmpty());
    }

    @Test
    void extraireUtilisateurId_doitRetournerLeMemeIdQueCeluiFourniALaGeneration() {
        // Arrange
        UUID utilisateurIdOriginal = UUID.randomUUID();
        String token = jwtService.genererToken(utilisateurIdOriginal, "test@taskcanvas.com");

        // Act
        UUID utilisateurIdExtrait = jwtService.extraireUtilisateurId(token);

        // Assert
        assertEquals(utilisateurIdOriginal, utilisateurIdExtrait);
    }

    @Test
    void extraireEmail_doitRetournerLeMemeEmailQueCeluiFourniALaGeneration() {
        // Arrange
        String emailOriginal = "bou@taskcanvas.com";
        String token = jwtService.genererToken(UUID.randomUUID(), emailOriginal);

        // Act
        String emailExtrait = jwtService.extraireEmail(token);

        // Assert
        assertEquals(emailOriginal, emailExtrait);
    }

    @Test
    void estTokenValide_doitRetournerTrue_pourUnTokenFraichementGenere() {
        // Arrange
        String token = jwtService.genererToken(UUID.randomUUID(), "test@taskcanvas.com");

        // Act
        boolean estValide = jwtService.estTokenValide(token);

        // Assert
        assertTrue(estValide);
    }

    @Test
    void estTokenValide_doitRetournerFalse_pourUnTokenExpire() {
        // Arrange : on force une expiration immédiate (0 milliseconde)
        ReflectionTestUtils.setField(jwtService, "expirationMs", 0L);
        String tokenExpire = jwtService.genererToken(UUID.randomUUID(), "test@taskcanvas.com");

        // Act
        boolean estValide = jwtService.estTokenValide(tokenExpire);

        // Assert
        assertFalse(estValide);
    }

    @Test
    void estTokenValide_doitRetournerFalse_pourUnTokenMalforme() {
        // Arrange
        String tokenInvalide = "ceci.nest.pas.un.vrai.token";

        // Act
        boolean estValide = jwtService.estTokenValide(tokenInvalide);

        // Assert
        assertFalse(estValide);
    }
}