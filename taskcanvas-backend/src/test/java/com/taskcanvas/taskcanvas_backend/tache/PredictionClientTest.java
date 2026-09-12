package com.taskcanvas.taskcanvas_backend.tache;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PredictionClientTest {

    @Mock
    private TacheRepository tacheRepository;

    @Mock
    private SousTacheRepository sousTacheRepository;

    @InjectMocks
    private PredictionClient predictionClient;

    private UUID tacheId;
    private Tache tache;

    @BeforeEach
    void setUp() {
        tacheId = UUID.randomUUID();
        tache = new Tache();
        tache.setId(tacheId);
        tache.setTitre("Tâche de test ML");
        tache.setDescription("Description pour la prédiction");
        tache.setTaskType("Développement");
        tache.setPriority("Haute");
        tache.setComplexity("Moyenne");
        tache.setContext("Télétravail");
    }

    @Test
    void predireEtMettreAJourTache_neDoitPasPlanter_siServiceNonDisponible() {
        when(tacheRepository.findById(tacheId)).thenReturn(Optional.of(tache));
        when(sousTacheRepository.findByTacheId(tacheId)).thenReturn(List.of());

        assertDoesNotThrow(() -> {
            CompletableFuture<Void> future = predictionClient.predireEtMettreAJourTache(tacheId, 60);
            future.join();
        });

        verify(tacheRepository, times(1)).findById(tacheId);
    }
}
