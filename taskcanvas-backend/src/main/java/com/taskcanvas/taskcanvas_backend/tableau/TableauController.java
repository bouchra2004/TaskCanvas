package com.taskcanvas.taskcanvas_backend.tableau;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/tableaux")
public class TableauController {

    private final TableauRepository tableauRepository;

    public TableauController(TableauRepository tableauRepository) {
        this.tableauRepository = tableauRepository;
    }

    private UUID getUtilisateurConnecteId() {
        return (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @GetMapping
    public List<Tableau> getAllTableaux() {
        UUID utilisateurId = getUtilisateurConnecteId();
        return tableauRepository.findAll().stream()
                .filter(t -> t.getUtilisateurId().equals(utilisateurId))
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tableau> getTableauById(@PathVariable UUID id) {
        return tableauRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Tableau creerTableau(@RequestBody Tableau tableau) {
        tableau.setUtilisateurId(getUtilisateurConnecteId());
        tableau.setDateCreation(LocalDateTime.now());
        tableau.setDateModification(LocalDateTime.now());
        if (tableau.getStructure() == null) {
            tableau.setStructure("{}");
        }
        return tableauRepository.save(tableau);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Tableau> mettreAJourStructure(@PathVariable UUID id, @RequestBody Tableau donneesModifiees) {
        return tableauRepository.findById(id)
                .map(tableau -> {
                    tableau.setStructure(donneesModifiees.getStructure());
                    tableau.setDateModification(LocalDateTime.now());
                    return ResponseEntity.ok(tableauRepository.save(tableau));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}