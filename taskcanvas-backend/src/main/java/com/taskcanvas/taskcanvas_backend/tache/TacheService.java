package com.taskcanvas.taskcanvas_backend.tache;

import com.taskcanvas.taskcanvas_backend.pomodoro.SessionPomodoro;
import com.taskcanvas.taskcanvas_backend.pomodoro.SessionPomodoroRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class TacheService {

    private final TacheRepository tacheRepository;
    private final SousTacheRepository sousTacheRepository;
    private final SessionPomodoroRepository sessionPomodoroRepository;
    private final PredictionClient predictionClient;

    public TacheService(TacheRepository tacheRepository,
                        SousTacheRepository sousTacheRepository,
                        SessionPomodoroRepository sessionPomodoroRepository,
                        PredictionClient predictionClient) {
        this.tacheRepository = tacheRepository;
        this.sousTacheRepository = sousTacheRepository;
        this.sessionPomodoroRepository = sessionPomodoroRepository;
        this.predictionClient = predictionClient;
    }

    public List<Tache> getTaches(UUID tableauId) {
        List<Tache> taches;
        if (tableauId != null) {
            taches = tacheRepository.findByTableauId(tableauId);
        } else {
            taches = tacheRepository.findAll();
        }
        taches.forEach(this::enrichirSousTachesCompte);
        return taches;
    }

    public Optional<Tache> getTacheParId(UUID id) {
        return tacheRepository.findById(id).map(tache -> {
            enrichirSousTachesCompte(tache);
            return tache;
        });
    }

    public Tache creerTache(Tache tache) {
        tache.setDateCreation(LocalDateTime.now());
        if (tache.getStatut() == null) {
            tache.setStatut("A_FAIRE");
        }

        Tache nouvelleTache = tacheRepository.save(tache);

        // Appel asynchrone de prédiction ML
        predictionClient.predireEtMettreAJourTache(nouvelleTache.getId(), tache.getEstimatedDurationMinutes());

        enrichirSousTachesCompte(nouvelleTache);
        return nouvelleTache;
    }

    public Optional<Tache> mettreAJourTache(UUID id, Tache donneesModifiees) {
        return tacheRepository.findById(id).map(tache -> {
            tache.setTitre(donneesModifiees.getTitre());
            tache.setDescription(donneesModifiees.getDescription());
            tache.setCouleur(donneesModifiees.getCouleur());

            String ancienStatut = tache.getStatut();
            String nouveauStatut = donneesModifiees.getStatut();
            tache.setStatut(nouveauStatut);

            if (donneesModifiees.getPriority() != null) tache.setPriority(donneesModifiees.getPriority());
            if (donneesModifiees.getTaskType() != null) tache.setTaskType(donneesModifiees.getTaskType());
            if (donneesModifiees.getComplexity() != null) tache.setComplexity(donneesModifiees.getComplexity());
            if (donneesModifiees.getContext() != null) tache.setContext(donneesModifiees.getContext());
            if (donneesModifiees.getDeadline() != null) tache.setDeadline(donneesModifiees.getDeadline());

            // Si le statut passe à "TERMINE", calculer le temps Pomodoro réel enregistré
            if ("TERMINE".equals(nouveauStatut) && !"TERMINE".equals(ancienStatut)) {
                List<SessionPomodoro> sessions = sessionPomodoroRepository.findByTacheIdAndStatut(id, "TERMINEE");
                int totalMinutes = sessions.stream()
                        .mapToInt(s -> s.getDureeTravail() != null ? s.getDureeTravail() : 0)
                        .sum();
                tache.setActualDurationMinutes(totalMinutes);
            }

            Tache tacheMiseAJour = tacheRepository.save(tache);

            // Appel asynchrone de prédiction ML
            predictionClient.predireEtMettreAJourTache(tacheMiseAJour.getId(), donneesModifiees.getEstimatedDurationMinutes());

            enrichirSousTachesCompte(tacheMiseAJour);
            return tacheMiseAJour;
        });
    }

    private void enrichirSousTachesCompte(Tache tache) {
        if (tache.getId() != null) {
            List<SousTache> sousTaches = sousTacheRepository.findByTacheId(tache.getId());
            tache.setNumberOfSubtasks(sousTaches.size());
            long terminees = sousTaches.stream().filter(st -> Boolean.TRUE.equals(st.getTerminee())).count();
            tache.setCompletedSubtasks((int) terminees);
        } else {
            tache.setNumberOfSubtasks(0);
            tache.setCompletedSubtasks(0);
        }
    }
}
