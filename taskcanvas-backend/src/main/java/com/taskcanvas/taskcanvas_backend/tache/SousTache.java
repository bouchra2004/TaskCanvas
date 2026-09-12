package com.taskcanvas.taskcanvas_backend.tache;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "sous_tache")
public class SousTache {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "tache_id", nullable = false)
    private UUID tacheId;

    @Column(name = "titre", nullable = false)
    private String titre;

    @Column(name = "terminee", nullable = false)
    private Boolean terminee = false;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getTacheId() { return tacheId; }
    public void setTacheId(UUID tacheId) { this.tacheId = tacheId; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public Boolean getTerminee() { return terminee; }
    public void setTerminee(Boolean terminee) { this.terminee = terminee; }

    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
}
