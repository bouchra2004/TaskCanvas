package com.taskcanvas.taskcanvas_backend.pomodoro;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PomodoroControllerTest {

    @Mock
    private SessionPomodoroRepository sessionRepository;

    @InjectMocks
    private PomodoroController pomodoroController;

    private UUID tacheId;
    private UUID tableauId;

    @BeforeEach
    void setUp() {
        tacheId = UUID.randomUUID();
        tableauId = UUID.randomUUID();
    }

    @Test
    void demarrerSession_doitAssignerValeursParDefaut_siNonFournies() {
        // Arrange
        SessionPomodoro nouvelleSession = new SessionPomodoro();
        nouvelleSession.setTacheId(tacheId);
        // dureeTravail et dureePause volontairement non définies

        when(sessionRepository.save(any(SessionPomodoro.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        SessionPomodoro resultat = pomodoroController.demarrerSession(nouvelleSession);

        // Assert
        assertEquals(25, resultat.getDureeTravail());
        assertEquals(5, resultat.getDureePause());
        assertEquals("EN_COURS", resultat.getStatut());
        assertNotNull(resultat.getDateDebut());
    }

    @Test
    void demarrerSession_doitConserverDureesPersonnalisees_siFournies() {
        // Arrange
        SessionPomodoro nouvelleSession = new SessionPomodoro();
        nouvelleSession.setTacheId(tacheId);
        nouvelleSession.setDureeTravail(45);
        nouvelleSession.setDureePause(10);

        when(sessionRepository.save(any(SessionPomodoro.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        SessionPomodoro resultat = pomodoroController.demarrerSession(nouvelleSession);

        // Assert
        assertEquals(45, resultat.getDureeTravail());
        assertEquals(10, resultat.getDureePause());
    }

    @Test
    void arreterSession_doitDefinirDateFinEtStatutTermine() {
        // Arrange
        SessionPomodoro sessionEnCours = new SessionPomodoro();
        sessionEnCours.setId(UUID.randomUUID());
        sessionEnCours.setTacheId(tacheId);
        sessionEnCours.setDateDebut(LocalDateTime.now().minusMinutes(25));
        sessionEnCours.setStatut("EN_COURS");

        when(sessionRepository.findById(sessionEnCours.getId())).thenReturn(Optional.of(sessionEnCours));
        when(sessionRepository.save(any(SessionPomodoro.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        SessionPomodoro resultat = pomodoroController.arreterSession(sessionEnCours.getId());

        // Assert
        assertEquals("TERMINEE", resultat.getStatut());
        assertNotNull(resultat.getDateFin());
    }

    @Test
    void arreterSession_doitLeverUneException_quandSessionIntrouvable() {
        // Arrange
        UUID idInexistant = UUID.randomUUID();
        when(sessionRepository.findById(idInexistant)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(RuntimeException.class, () -> pomodoroController.arreterSession(idInexistant));
    }

    @Test
    void getStatistiques_doitCalculerLeTotalDesMinutesEtSessions() {
        // Arrange : deux sessions terminées, sur deux jours différents
        SessionPomodoro session1 = creerSessionTerminee(25, LocalDateTime.now().minusDays(1));
        SessionPomodoro session2 = creerSessionTerminee(25, LocalDateTime.now());

        when(sessionRepository.findSessionsTermineesParTableau(tableauId))
                .thenReturn(List.of(session1, session2));

        // Act
        Map<String, Object> resultat = pomodoroController.getStatistiques(tableauId);

        // Assert
        assertEquals(50L, resultat.get("totalMinutes"));
        assertEquals(2, resultat.get("totalSessions"));
        assertEquals(1L, resultat.get("sessionsAujourdHui"));
    }

    @Test
    void getStatistiques_doitRetournerZero_quandAucuneSession() {
        // Arrange
        when(sessionRepository.findSessionsTermineesParTableau(tableauId)).thenReturn(List.of());

        // Act
        Map<String, Object> resultat = pomodoroController.getStatistiques(tableauId);

        // Assert
        assertEquals(0L, resultat.get("totalMinutes"));
        assertEquals(0, resultat.get("totalSessions"));
    }

    private SessionPomodoro creerSessionTerminee(int dureeTravail, LocalDateTime dateDebut) {
        SessionPomodoro session = new SessionPomodoro();
        session.setId(UUID.randomUUID());
        session.setTacheId(tacheId);
        session.setDureeTravail(dureeTravail);
        session.setDateDebut(dateDebut);
        session.setDateFin(dateDebut.plusMinutes(dureeTravail));
        session.setStatut("TERMINEE");
        return session;
    }
}