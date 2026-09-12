package com.taskcanvas.taskcanvas_backend.tache;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Component
public class PredictionClient {

    private static final Logger logger = LoggerFactory.getLogger(PredictionClient.class);

    private final TacheRepository tacheRepository;
    private final SousTacheRepository sousTacheRepository;

    @Value("${prediction.service.url:http://localhost:8000}")
    private String predictionServiceUrl;

    public PredictionClient(TacheRepository tacheRepository, SousTacheRepository sousTacheRepository) {
        this.tacheRepository = tacheRepository;
        this.sousTacheRepository = sousTacheRepository;
    }

    @Async
    public CompletableFuture<Void> predireEtMettreAJourTache(UUID tacheId, Integer estimatedDurationMinutesInput) {
        try {
            Tache tache = tacheRepository.findById(tacheId).orElse(null);
            if (tache == null) {
                return CompletableFuture.completedFuture(null);
            }

            int numberOfSubtasks = sousTacheRepository.findByTacheId(tacheId).size();

            Map<String, Object> payload = construirePayload(tache, estimatedDurationMinutesInput, numberOfSubtasks);

            SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
            factory.setConnectTimeout(2500);
            factory.setReadTimeout(2500);
            RestTemplate restTemplate = new RestTemplate(factory);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(payload, headers);
            String url = predictionServiceUrl + "/predict";

            Map<?, ?> response = restTemplate.postForObject(url, requestEntity, Map.class);
            if (response != null && response.containsKey("predicted_duration_minutes")) {
                Object predictedObj = response.get("predicted_duration_minutes");
                if (predictedObj instanceof Number) {
                    Integer predicted = ((Number) predictedObj).intValue();
                    tache.setPredictedDurationMinutes(predicted);
                    tacheRepository.save(tache);
                    logger.info("Prédiction de durée enregistrée pour la tâche {} : {} min", tacheId, predicted);
                }
            }
        } catch (Exception e) {
            logger.warn("Erreur ou indisponibilité du service de prédiction ML pour la tâche {} : {}", tacheId, e.getMessage());
        }
        return CompletableFuture.completedFuture(null);
    }

    private Map<String, Object> construirePayload(Tache tache, Integer estimatedDurationInput, int numberOfSubtasks) {
        Map<String, Object> payload = new HashMap<>();

        String titre = tache.getTitre() != null ? tache.getTitre() : "";
        String desc = tache.getDescription() != null ? tache.getDescription() : "";
        String text = (titre + " " + desc).trim();
        payload.put("text", text.isEmpty() ? "Tâche sans titre" : text);

        payload.put("task_type", tache.getTaskType() != null && !tache.getTaskType().isEmpty() ? tache.getTaskType() : "Développement");
        payload.put("priority", tache.getPriority() != null && !tache.getPriority().isEmpty() ? tache.getPriority() : "Moyenne");
        payload.put("complexity", tache.getComplexity() != null && !tache.getComplexity().isEmpty() ? tache.getComplexity() : "Moyenne");

        int estimatedDuration = (estimatedDurationInput != null && estimatedDurationInput > 0) ? estimatedDurationInput : 30;
        payload.put("estimated_duration_minutes", estimatedDuration);

        int pomodoroDuration = 25;
        payload.put("pomodoro_duration_minutes", pomodoroDuration);

        int estimatedPomodoros = (int) Math.max(1, Math.round((double) estimatedDuration / (double) pomodoroDuration));
        payload.put("estimated_pomodoros", estimatedPomodoros);

        payload.put("number_of_subtasks", numberOfSubtasks);

        int deadlineDaysLeft = 7;
        if (tache.getDeadline() != null) {
            long days = ChronoUnit.DAYS.between(LocalDate.now(), tache.getDeadline());
            deadlineDaysLeft = (int) days;
        }
        payload.put("deadline_days_left", deadlineDaysLeft);

        payload.put("context", tache.getContext() != null && !tache.getContext().isEmpty() ? tache.getContext() : "Bureau");
        payload.put("day_of_week", getJourSemaineFr(LocalDate.now()));

        return payload;
    }

    private String getJourSemaineFr(LocalDate date) {
        DayOfWeek dow = date.getDayOfWeek();
        switch (dow) {
            case MONDAY: return "Lundi";
            case TUESDAY: return "Mardi";
            case WEDNESDAY: return "Mercredi";
            case THURSDAY: return "Jeudi";
            case FRIDAY: return "Vendredi";
            case SATURDAY: return "Samedi";
            case SUNDAY: return "Dimanche";
            default: return "Lundi";
        }
    }
}
