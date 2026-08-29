package com.taskcanvas.taskcanvas_backend.tableau;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TableauControllerTest {

    @Mock
    private TableauRepository tableauRepository;

    @InjectMocks
    private TableauController tableauController;

    private UUID utilisateurConnecteId;
    private Tableau tableauDeCetUtilisateur;
    private Tableau tableauDunAutreUtilisateur;

    @BeforeEach
    void setUp() {
        utilisateurConnecteId = UUID.randomUUID();

        // Simule un utilisateur authentifié, exactement comme le ferait JwtAuthFilter en production
        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(utilisateurConnecteId, null, Collections.emptyList());
        SecurityContextHolder.getContext().setAuthentication(authentication);

        tableauDeCetUtilisateur = new Tableau();
        tableauDeCetUtilisateur.setId(UUID.randomUUID());
        tableauDeCetUtilisateur.setNom("Mon tableau");
        tableauDeCetUtilisateur.setUtilisateurId(utilisateurConnecteId);
        tableauDeCetUtilisateur.setStructure("{}");

        tableauDunAutreUtilisateur = new Tableau();
        tableauDunAutreUtilisateur.setId(UUID.randomUUID());
        tableauDunAutreUtilisateur.setNom("Tableau d'un autre");
        tableauDunAutreUtilisateur.setUtilisateurId(UUID.randomUUID()); // id différent
        tableauDunAutreUtilisateur.setStructure("{}");
    }

    @AfterEach
    void tearDown() {
        // Nettoie le contexte de sécurité après chaque test, pour ne pas polluer les tests suivants
        SecurityContextHolder.clearContext();
    }

    @Test
    void getAllTableaux_doitRetournerSeulementLesTableauxDeLutilisateurConnecte() {
        // Arrange
        when(tableauRepository.findAll()).thenReturn(List.of(tableauDeCetUtilisateur, tableauDunAutreUtilisateur));

        // Act
        List<Tableau> resultat = tableauController.getAllTableaux();

        // Assert
        assertEquals(1, resultat.size());
        assertEquals(tableauDeCetUtilisateur.getId(), resultat.get(0).getId());
    }

    @Test
    void creerTableau_doitAssignerAutomatiquementLutilisateurConnecte() {
        // Arrange
        Tableau nouveauTableau = new Tableau();
        nouveauTableau.setNom("Nouveau tableau");
        // Remarque : pas de utilisateurId défini ici — c'est le contrôleur qui doit l'assigner

        when(tableauRepository.save(any(Tableau.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Tableau resultat = tableauController.creerTableau(nouveauTableau);

        // Assert
        assertEquals(utilisateurConnecteId, resultat.getUtilisateurId());
        assertNotNull(resultat.getDateCreation());
        assertEquals("{}", resultat.getStructure());
    }

    @Test
    void creerTableau_doitConserverLaStructureFournie_siPresente() {
        // Arrange
        Tableau nouveauTableau = new Tableau();
        nouveauTableau.setNom("Tableau avec structure");
        nouveauTableau.setStructure("{\"grille\":{\"lignes\":[]}}");

        when(tableauRepository.save(any(Tableau.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Tableau resultat = tableauController.creerTableau(nouveauTableau);

        // Assert
        assertEquals("{\"grille\":{\"lignes\":[]}}", resultat.getStructure());
    }

    @Test
    void getTableauById_doitRetournerLeTableau_quandIlExiste() {
        // Arrange
        when(tableauRepository.findById(tableauDeCetUtilisateur.getId()))
                .thenReturn(Optional.of(tableauDeCetUtilisateur));

        // Act
        ResponseEntity<Tableau> reponse = tableauController.getTableauById(tableauDeCetUtilisateur.getId());

        // Assert
        assertEquals(200, reponse.getStatusCode().value());
        assertEquals(tableauDeCetUtilisateur.getId(), reponse.getBody().getId());
    }

    @Test
    void getTableauById_doitRetourner404_quandInexistant() {
        // Arrange
        UUID idInexistant = UUID.randomUUID();
        when(tableauRepository.findById(idInexistant)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Tableau> reponse = tableauController.getTableauById(idInexistant);

        // Assert
        assertEquals(404, reponse.getStatusCode().value());
    }

    @Test
    void mettreAJourStructure_doitModifierUniquementLaStructureEtLaDate() {
        // Arrange
        String ancienNom = tableauDeCetUtilisateur.getNom();
        Tableau donneesModifiees = new Tableau();
        donneesModifiees.setStructure("{\"nouvelleStructure\":true}");

        when(tableauRepository.findById(tableauDeCetUtilisateur.getId()))
                .thenReturn(Optional.of(tableauDeCetUtilisateur));
        when(tableauRepository.save(any(Tableau.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        ResponseEntity<Tableau> reponse = tableauController.mettreAJourStructure(tableauDeCetUtilisateur.getId(), donneesModifiees);

        // Assert
        assertEquals(200, reponse.getStatusCode().value());
        assertEquals("{\"nouvelleStructure\":true}", reponse.getBody().getStructure());
        assertEquals(ancienNom, reponse.getBody().getNom()); // le nom ne doit pas avoir changé
    }
}