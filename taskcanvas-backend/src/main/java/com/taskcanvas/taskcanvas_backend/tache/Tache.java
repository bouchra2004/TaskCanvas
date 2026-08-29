package com.taskcanvas.taskcanvas_backend.tache;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;
@Entity
@Table(name = "tache")
public class Tache {
    @Id
    @GeneratedValue
    private UUID id ;

    @Column(name = "tableau_id")
    private  UUID tableauId;

    @Column(name = "cellule_id")
    private String celluleId;

    private String titre;
    private String description;
    private String couleur;
    private String statut;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getTableauId() { return tableauId; }
    public void setTableauId(UUID tableauId) { this.tableauId = tableauId; }

    public String getCelluleId() { return celluleId; }
    public void setCelluleId(String celluleId) { this.celluleId = celluleId; }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCouleur() { return couleur; }
    public void setCouleur(String couleur) { this.couleur = couleur; }

    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }

    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
}
