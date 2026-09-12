package com.taskcanvas.taskcanvas_backend.tache;

import com.taskcanvas.taskcanvas_backend.pomodoro.SessionPomodoro;
import com.taskcanvas.taskcanvas_backend.pomodoro.SessionPomodoroRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TacheServiceTest {

    @Mock
    private TacheRepository tacheRepository;

    @Mock
    private SousTacheRepository sousTacheRepository;

    @Mock
    private SessionPomodoroRepository sessionPomodoroRepository;

    @Mock
    private PredictionClient predictionClient;

    @InjectMocks
    private TacheService tacheService;

    private UUID tacheId;
    private Tache tacheExistante;

    @BeforeEach
    void setUp() {
        tacheId = UUID.randomUUID();
        tacheExistante = new Tache();
        tacheExistante.setId(tacheId);
        tacheExistante.setTitre("Tâche initiale");
        tacheExistante.setStatut("A_FAIRE");
        tacheExistante.setDateCreation(LocalDateTime.now());
    }

    @Test
    void creerTache_doitDefinirStatutParDefautEtAppelerPrediction() {
        Tache nouvelleTache = new Tache();
        nouvelleTache.setTitre("Ma nouvelle tâche");
        nouvelleTache.setEstimatedDurationMinutes(45);

        when(tacheRepository.save(any(Tache.class))).thenAnswer(invocation -> {
            Tache t = invocation.getArgument(0);
            t.setId(UUID.randomUUID());
            return t;
        });
        when(sousTacheRepository.findByTacheId(any())).thenReturn(List.of());
        when(predictionClient.predireEtMettreAJourTache(any(), eq(45)))
                .thenReturn(CompletableFuture.completedFuture(null));

        Tache resultat = tacheService.creerTache(nouvelleTache);

        assertNotNull(resultat.getId());
        assertEquals("A_FAIRE", resultat.getStatut());
        assertEquals(0, resultat.getNumberOfSubtasks());
        verify(predictionClient, times(1)).predireEtMettreAJourTache(any(), eq(45));
    }

    @Test
    void mettreAJourTache_doitCalculerActualDuration_quandPassageATermine() {
        Tache modification = new Tache();
        modification.setTitre("Tâche terminée");
        modification.setStatut("TERMINE");

        SessionPomodoro s1 = new SessionPomodoro();
        s1.setDureeTravail(25);
        s1.setStatut("TERMINEE");

        SessionPomodoro s2 = new SessionPomodoro();
        s2.setDureeTravail(30);
        s2.setStatut("TERMINEE");

        when(tacheRepository.findById(tacheId)).thenReturn(Optional.of(tacheExistante));
        when(sessionPomodoroRepository.findByTacheIdAndStatut(tacheId, "TERMINEE")).thenReturn(List.of(s1, s2));
        when(tacheRepository.save(any(Tache.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(sousTacheRepository.findByTacheId(tacheId)).thenReturn(List.of());
        when(predictionClient.predireEtMettreAJourTache(eq(tacheId), any()))
                .thenReturn(CompletableFuture.completedFuture(null));

        Optional<Tache> resOpt = tacheService.mettreAJourTache(tacheId, modification);

        assertTrue(resOpt.isPresent());
        Tache res = resOpt.get();
        assertEquals("TERMINE", res.getStatut());
        assertEquals(55, res.getActualDurationMinutes());
        verify(sessionPomodoroRepository, times(1)).findByTacheIdAndStatut(tacheId, "TERMINEE");
    }

    @Test
    void getTaches_doitEnrichirChampsSousTaches() {
        SousTache st1 = new SousTache();
        st1.setTerminee(true);
        SousTache st2 = new SousTache();
        st2.setTerminee(false);

        when(tacheRepository.findAll()).thenReturn(List.of(tacheExistante));
        when(sousTacheRepository.findByTacheId(tacheId)).thenReturn(List.of(st1, st2));

        List<Tache> res = tacheService.getTaches(null);

        assertEquals(1, res.size());
        assertEquals(2, res.get(0).getNumberOfSubtasks());
        assertEquals(1, res.get(0).getCompletedSubtasks());
    }
}
