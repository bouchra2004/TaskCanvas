package com.taskcanvas.taskcanvas_backend.pomodoro;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.UUID;

public interface SessionPomodoroRepository extends JpaRepository<SessionPomodoro, UUID> {

    @Query("SELECT s FROM SessionPomodoro s, com.taskcanvas.taskcanvas_backend.tache.Tache t " +
            "WHERE s.tacheId = t.id AND t.tableauId = :tableauId AND s.dateFin IS NOT NULL")
    List<SessionPomodoro> findSessionsTermineesParTableau(@Param("tableauId") UUID tableauId);

    List<SessionPomodoro> findByTacheIdAndStatut(UUID tacheId, String statut);
}