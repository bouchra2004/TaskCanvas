package com.taskcanvas.taskcanvas_backend.tache;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TacheControllerTest {

    @Mock
    private TacheService tacheService;

    @InjectMocks
    private TacheController tacheController;

    private UUID tableauId;
    private Tache tacheExistante;

    @BeforeEach
    void setUp() {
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
    void getTaches_avecTableauId_doitAppelerTacheService() {
        when(tacheService.getTaches(tableauId)).thenReturn(List.of(tacheExistante));

        List<Tache> resultat = tacheController.getTaches(tableauId);

        assertEquals(1, resultat.size());
        verify(tacheService, times(1)).getTaches(tableauId);
    }

    @Test
    void getTaches_sansTableauId_doitAppelerTacheService() {
        when(tacheService.getTaches(null)).thenReturn(List.of(tacheExistante));

        List<Tache> resultat = tacheController.getTaches(null);

        assertEquals(1, resultat.size());
        verify(tacheService, times(1)).getTaches(null);
    }

    @Test
    void getTacheParId_doitRetournerTache_quandExiste() {
        when(tacheService.getTacheParId(tacheExistante.getId())).thenReturn(Optional.of(tacheExistante));

        ResponseEntity<Tache> reponse = tacheController.getTacheParId(tacheExistante.getId());

        assertEquals(200, reponse.getStatusCode().value());
        assertEquals("Tâche existante", reponse.getBody().getTitre());
    }

    @Test
    void getTacheParId_doitRetourner404_quandInexistante() {
        UUID idInexistant = UUID.randomUUID();
        when(tacheService.getTacheParId(idInexistant)).thenReturn(Optional.empty());

        ResponseEntity<Tache> reponse = tacheController.getTacheParId(idInexistant);

        assertEquals(404, reponse.getStatusCode().value());
    }

    @Test
    void creerTache_doitDeleguerAuService() {
        Tache nouvelleTache = new Tache();
        nouvelleTache.setTitre("Nouvelle tâche");

        when(tacheService.creerTache(any(Tache.class))).thenReturn(nouvelleTache);

        Tache resultat = tacheController.creerTache(nouvelleTache);

        assertNotNull(resultat);
        verify(tacheService, times(1)).creerTache(nouvelleTache);
    }

    @Test
    void mettreAJourTache_doitRetourner200EtTacheModifiee() {
        Tache donneesModifiees = new Tache();
        donneesModifiees.setTitre("Titre modifié");

        when(tacheService.mettreAJourTache(eq(tacheExistante.getId()), any(Tache.class)))
                .thenReturn(Optional.of(tacheExistante));

        ResponseEntity<Tache> reponse = tacheController.mettreAJourTache(tacheExistante.getId(), donneesModifiees);

        assertEquals(200, reponse.getStatusCode().value());
        verify(tacheService, times(1)).mettreAJourTache(eq(tacheExistante.getId()), any(Tache.class));
    }

    @Test
    void mettreAJourTache_doitRetourner404_quandInexistante() {
        UUID idInexistant = UUID.randomUUID();
        when(tacheService.mettreAJourTache(eq(idInexistant), any(Tache.class)))
                .thenReturn(Optional.empty());

        ResponseEntity<Tache> reponse = tacheController.mettreAJourTache(idInexistant, new Tache());

        assertEquals(404, reponse.getStatusCode().value());
    }
}
