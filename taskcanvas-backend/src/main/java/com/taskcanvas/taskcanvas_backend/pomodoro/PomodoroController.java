package com.taskcanvas.taskcanvas_backend.pomodoro;

import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/pomodoro")
public class PomodoroController {

    private final SessionPomodoroRepository sessionRepository;

    public PomodoroController(SessionPomodoroRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    @GetMapping
    public List<SessionPomodoro> getAllSessions() {
        return sessionRepository.findAll();
    }

    @PostMapping("/demarrer")
    public SessionPomodoro demarrerSession(@RequestBody SessionPomodoro session) {
        session.setDateDebut(LocalDateTime.now());
        session.setStatut("EN_COURS");
        if (session.getDureeTravail() == null) session.setDureeTravail(25);
        if (session.getDureePause() == null) session.setDureePause(5);
        return sessionRepository.save(session);
    }

    @PostMapping("/{id}/arreter")
    public SessionPomodoro arreterSession(@PathVariable UUID id) {
        SessionPomodoro session = sessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Session introuvable"));
        session.setDateFin(LocalDateTime.now());
        session.setStatut("TERMINEE");
        return sessionRepository.save(session);
    }

    @GetMapping("/stats")
    public Map<String, Object> getStatistiques(@RequestParam UUID tableauId) {
        List<SessionPomodoro> sessions = sessionRepository.findSessionsTermineesParTableau(tableauId);

        // Regroupe le nombre de minutes travaillées par jour
        Map<LocalDate, Long> minutesParJour = sessions.stream()
                .collect(Collectors.groupingBy(
                        s -> s.getDateDebut().toLocalDate(),
                        Collectors.summingLong(SessionPomodoro::getDureeTravail)
                ));

        List<Map<String, Object>> parJour = minutesParJour.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(e -> {
                    Map<String, Object> point = new LinkedHashMap<>();
                    point.put("date", e.getKey().toString());
                    point.put("minutes", e.getValue());
                    return point;
                })
                .collect(Collectors.toList());

        long totalMinutes = sessions.stream().mapToLong(SessionPomodoro::getDureeTravail).sum();
        int totalSessions = sessions.size();

        LocalDate aujourdHui = LocalDate.now();
        long sessionsAujourdHui = sessions.stream()
                .filter(s -> s.getDateDebut().toLocalDate().equals(aujourdHui))
                .count();

        Map<String, Object> resultat = new LinkedHashMap<>();
        resultat.put("parJour", parJour);
        resultat.put("totalMinutes", totalMinutes);
        resultat.put("totalSessions", totalSessions);
        resultat.put("sessionsAujourdHui", sessionsAujourdHui);
        return resultat;
    }
}