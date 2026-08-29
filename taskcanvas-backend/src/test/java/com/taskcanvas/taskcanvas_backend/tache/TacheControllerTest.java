package com.taskcanvas.taskcanvas_backend.tache;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class)
public class TacheControllerTest {
    @Mock
    private TacheRepository tacheRepository;

    @InjectMocks
    private TacheController tacheController;

    private UUID tableauId;
    private Tache tacheExistante;

    @BeforeEach
    void setUp(){
        tableauId = UUID.randomUUID();
        tacheExistante = new Tache();
        tacheExistante.setId(UUID.randomUUID());
        tacheExistante.setTableauId(tableauId);
        tacheExistante.setCelluleId("cell-row-1-col-1");
        tacheExistante.setTitre("Tâche existante");
        tacheExistante.setStatut("A_FAIRE");
        tacheExistante.setDateCreation(LocalDateTime.now());
    }
    @Test
    void getTaches_avecTabeauId_doitAppelerFindByTableauId(){

        //Arrange
        when(tacheRepository.findByTableauId(tableauId)).thenReturn(List.of(tacheExistante));

        //Act
        List<Tache> resultat = tacheController.getTaches(tableauId);
        //assert

        assertEquals(1, resultat.size());
        verify(tacheRepository, times(1)).findByTableauId(tableauId);
        verify(tacheRepository, never()).findAll();
    }

    @Test
    void getTaches_sansTableauId_doitAppelerFindAll() {
        // Arrange
        when(tacheRepository.findAll()).thenReturn(List.of(tacheExistante));

        // Act
        List<Tache> resultat = tacheController.getTaches(null);

        // Assert
        assertEquals(1, resultat.size());
        verify(tacheRepository, times(1)).findAll();
        verify(tacheRepository, never()).findByTableauId(any());
    }

    @Test
    void creerTache_doitAssignerStatutParDefaut_siNonFourni() {
        // Arrange
        Tache nouvelleTache = new Tache();
        nouvelleTache.setTableauId(tableauId);
        nouvelleTache.setCelluleId("cell-row-2-col-1");
        nouvelleTache.setTitre("Nouvelle tâche");
        // statut volontairement non défini

        when(tacheRepository.save(any(Tache.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Tache resultat = tacheController.creerTache(nouvelleTache);
       // Assert
        assertEquals("A_FAIRE", resultat.getStatut());
        assertNotNull(resultat.getDateCreation());
    }
    @Test
    void creerTache_doitConserverStatutFourni_siPresent() {
        // Arrange
        Tache nouvelleTache = new Tache();
        nouvelleTache.setTableauId(tableauId);
        nouvelleTache.setCelluleId("cell-row-2-col-1");
        nouvelleTache.setTitre("Tâche déjà en cours");
        nouvelleTache.setStatut("EN_COURS");

        when(tacheRepository.save(any(Tache.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Tache resultat = tacheController.creerTache(nouvelleTache);

        // Assert
        assertEquals("EN_COURS", resultat.getStatut());
    }

    @Test
    void mettreAJourTache_doitModifierLesChampsAttendus() {
        // Arrange
        Tache donneesModifiees = new Tache();
        donneesModifiees.setTitre("Titre modifié");
        donneesModifiees.setDescription("Nouvelle description");
        donneesModifiees.setCouleur("#bfdbfe");
        donneesModifiees.setStatut("TERMINE");

        when(tacheRepository.findById(tacheExistante.getId())).thenReturn(Optional.of(tacheExistante));
        when(tacheRepository.save(any(Tache.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        ResponseEntity<Tache> reponse = tacheController.mettreAJourTache(tacheExistante.getId(), donneesModifiees);

        // Assert
        assertEquals(200, reponse.getStatusCode().value());
        assertEquals("Titre modifié", reponse.getBody().getTitre());
        assertEquals("TERMINE", reponse.getBody().getStatut());
    }
    @Test
    void mettreAJourTache_doitRetourner404_quandInexistante() {
        // Arrange
        UUID idInexistant = UUID.randomUUID();
        when(tacheRepository.findById(idInexistant)).thenReturn(Optional.empty());

        // Act
        ResponseEntity<Tache> reponse = tacheController.mettreAJourTache(idInexistant, new Tache());

        // Assert
        assertEquals(404, reponse.getStatusCode().value());
    }
}
