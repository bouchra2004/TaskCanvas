package com.taskcanvas.taskcanvas_backend.tache;
import jakarta.persistence.*;
import java.time.LocalDate;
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

    private String priority;

    @Column(name = "task_type")
    private String taskType;

    private String complexity;
    private String context;

    @Column(name = "deadline")
    private LocalDate deadline;

    @Column(name = "predicted_duration_minutes")
    private Integer predictedDurationMinutes;

    @Column(name = "actual_duration_minutes")
    private Integer actualDurationMinutes;

    @Transient
    private Integer estimatedDurationMinutes;

    @Transient
    private Integer numberOfSubtasks;

    @Transient
    private Integer completedSubtasks;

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

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getTaskType() { return taskType; }
    public void setTaskType(String taskType) { this.taskType = taskType; }

    public String getComplexity() { return complexity; }
    public void setComplexity(String complexity) { this.complexity = complexity; }

    public String getContext() { return context; }
    public void setContext(String context) { this.context = context; }

    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }

    public Integer getPredictedDurationMinutes() { return predictedDurationMinutes; }
    public void setPredictedDurationMinutes(Integer predictedDurationMinutes) { this.predictedDurationMinutes = predictedDurationMinutes; }

    public Integer getActualDurationMinutes() { return actualDurationMinutes; }
    public void setActualDurationMinutes(Integer actualDurationMinutes) { this.actualDurationMinutes = actualDurationMinutes; }

    public Integer getEstimatedDurationMinutes() { return estimatedDurationMinutes; }
    public void setEstimatedDurationMinutes(Integer estimatedDurationMinutes) { this.estimatedDurationMinutes = estimatedDurationMinutes; }

    public Integer getNumberOfSubtasks() { return numberOfSubtasks; }
    public void setNumberOfSubtasks(Integer numberOfSubtasks) { this.numberOfSubtasks = numberOfSubtasks; }

    public Integer getCompletedSubtasks() { return completedSubtasks; }
    public void setCompletedSubtasks(Integer completedSubtasks) { this.completedSubtasks = completedSubtasks; }

    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
}
