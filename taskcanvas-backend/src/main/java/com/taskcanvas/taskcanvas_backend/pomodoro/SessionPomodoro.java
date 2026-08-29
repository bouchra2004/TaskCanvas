package com.taskcanvas.taskcanvas_backend.pomodoro;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "session_pomodoro")
public class SessionPomodoro {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "tache_id")
    private UUID tacheId;

    @Column(name = "date_debut")
    private LocalDateTime dateDebut;

    @Column(name = "date_fin")
    private LocalDateTime dateFin;

    @Column(name = "duree_travail")
    private Integer dureeTravail;

    @Column(name = "duree_pause")
    private Integer dureePause;

    private String statut;

    // Getters et setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getTacheId() { return tacheId; }
    public void setTacheId(UUID tacheId) { this.tacheId = tacheId; }

    public LocalDateTime getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDateTime dateDebut) { this.dateDebut = dateDebut; }

    public LocalDateTime getDateFin() { return dateFin; }
    public void setDateFin(LocalDateTime dateFin) { this.dateFin = dateFin; }

    public Integer getDureeTravail() { return dureeTravail; }
    public void setDureeTravail(Integer dureeTravail) { this.dureeTravail = dureeTravail; }

    public Integer getDureePause() { return dureePause; }
    public void setDureePause(Integer dureePause) { this.dureePause = dureePause; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
}