package com.taskcanvas.taskcanvas_backend.integration;

import com.taskcanvas.taskcanvas_backend.security.dto.AuthResponse;
import com.taskcanvas.taskcanvas_backend.security.dto.RegisterRequest;
import com.taskcanvas.taskcanvas_backend.tableau.Tableau;
import com.taskcanvas.taskcanvas_backend.tableau.TableauRepository;
import com.taskcanvas.taskcanvas_backend.utilisateur.UtilisateurRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.*;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AuthFlowIntegrationTest {

    @DynamicPropertySource
    static void configurerProprietes(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> "jdbc:postgresql://localhost:5432/taskcanvas_test");
        registry.add("spring.datasource.username", () -> "taskcanvas_user");
        registry.add("spring.datasource.password", () -> "taskcanvas_pass");
    }

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private TableauRepository tableauRepository;

    @AfterEach
    void nettoyerApresChaqueTest() {
        tableauRepository.deleteAll();
        utilisateurRepository.deleteAll();
    }

    @Test
    void parcoursComplet_inscriptionPuisCreationDeTableau_doitFonctionnerDeBoutEnBout() {
        RegisterRequest inscription = new RegisterRequest();
        inscription.setNom("Test Intégration");
        inscription.setEmail("integration@taskcanvas.com");
        inscription.setMotDePasse("motdepasse123");

        ResponseEntity<AuthResponse> reponseInscription =
                restTemplate.postForEntity("/api/auth/register", inscription, AuthResponse.class);

        assertEquals(HttpStatus.OK, reponseInscription.getStatusCode());
        String token = reponseInscription.getBody().getToken();
        assertNotNull(token);

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);

        Tableau nouveauTableau = new Tableau();
        nouveauTableau.setNom("Tableau de test");

        ResponseEntity<Tableau> reponseCreation = restTemplate.postForEntity(
                "/api/tableaux", new HttpEntity<>(nouveauTableau, headers), Tableau.class);

        assertEquals(HttpStatus.OK, reponseCreation.getStatusCode());
        assertEquals("Tableau de test", reponseCreation.getBody().getNom());

        ResponseEntity<Tableau[]> reponseListe = restTemplate.exchange(
                "/api/tableaux", HttpMethod.GET, new HttpEntity<>(headers), Tableau[].class);

        assertEquals(1, reponseListe.getBody().length);
    }

    @Test
    void creerTableau_doitEchouer_sansTokenDauthentification() {
        Tableau nouveauTableau = new Tableau();
        nouveauTableau.setNom("Tableau sans auth");

        ResponseEntity<String> reponse =
                restTemplate.postForEntity("/api/tableaux", nouveauTableau, String.class);

        assertEquals(HttpStatus.FORBIDDEN, reponse.getStatusCode());
    }

    @Test
    void isolationDesDonnees_deuxUtilisateurs_neDoiventPasVoirLesTableauxDeLautre() {
        RegisterRequest inscriptionA = new RegisterRequest();
        inscriptionA.setNom("Utilisateur A");
        inscriptionA.setEmail("userA@taskcanvas.com");
        inscriptionA.setMotDePasse("motdepasse123");
        String tokenA = restTemplate.postForEntity("/api/auth/register", inscriptionA, AuthResponse.class)
                .getBody().getToken();

        RegisterRequest inscriptionB = new RegisterRequest();
        inscriptionB.setNom("Utilisateur B");
        inscriptionB.setEmail("userB@taskcanvas.com");
        inscriptionB.setMotDePasse("motdepasse123");
        String tokenB = restTemplate.postForEntity("/api/auth/register", inscriptionB, AuthResponse.class)
                .getBody().getToken();

        HttpHeaders headersA = new HttpHeaders();
        headersA.setBearerAuth(tokenA);
        Tableau tableauDeA = new Tableau();
        tableauDeA.setNom("Tableau de A");
        restTemplate.postForEntity("/api/tableaux", new HttpEntity<>(tableauDeA, headersA), Tableau.class);

        HttpHeaders headersB = new HttpHeaders();
        headersB.setBearerAuth(tokenB);
        ResponseEntity<Tableau[]> reponseB = restTemplate.exchange(
                "/api/tableaux", HttpMethod.GET, new HttpEntity<>(headersB), Tableau[].class);

        assertEquals(0, reponseB.getBody().length);
    }
}