package com.taskcanvas.taskcanvas_backend.tache;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class SousTacheControllerTest {

    @Mock
    private SousTacheRepository sousTacheRepository;

    @InjectMocks
    private SousTacheController sousTacheController;

    private UUID tacheId;
    private SousTache sousTache;

    @BeforeEach
    void setUp() {
        tacheId = UUID.randomUUID();
        sousTache = new SousTache();
        sousTache.setId(UUID.randomUUID());
        sousTache.setTacheId(tacheId);
        sousTache.setTitre("Sous-tâche test");
        sousTache.setTerminee(false);
    }

    @Test
    void getSousTaches_doitRetournerListe() {
        when(sousTacheRepository.findByTacheId(tacheId)).thenReturn(List.of(sousTache));

        List<SousTache> res = sousTacheController.getSousTaches(tacheId);

        assertEquals(1, res.size());
        assertEquals("Sous-tâche test", res.get(0).getTitre());
    }

    @Test
    void creerSousTache_doitInitialiserEtSauvegarder() {
        SousTache nouvelle = new SousTache();
        nouvelle.setTitre("Nouvelle sous-tâche");

        when(sousTacheRepository.save(any(SousTache.class))).thenAnswer(i -> i.getArgument(0));

        SousTache res = sousTacheController.creerSousTache(tacheId, nouvelle);

        assertEquals(tacheId, res.getTacheId());
        assertFalse(res.getTerminee());
        assertNotNull(res.getDateCreation());
    }

    @Test
    void mettreAJourSousTache_doitModifierProprietes() {
        SousTache donneesModif = new SousTache();
        donneesModif.setTerminee(true);

        when(sousTacheRepository.findById(sousTache.getId())).thenReturn(Optional.of(sousTache));
        when(sousTacheRepository.save(any(SousTache.class))).thenAnswer(i -> i.getArgument(0));

        ResponseEntity<SousTache> response = sousTacheController.mettreAJourSousTache(sousTache.getId(), donneesModif);

        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody().getTerminee());
    }

    @Test
    void supprimerSousTache_doitSupprimer_quandExiste() {
        when(sousTacheRepository.existsById(sousTache.getId())).thenReturn(true);

        ResponseEntity<Void> response = sousTacheController.supprimerSousTache(sousTache.getId());

        assertEquals(204, response.getStatusCode().value());
        verify(sousTacheRepository, times(1)).deleteById(sousTache.getId());
    }
}
