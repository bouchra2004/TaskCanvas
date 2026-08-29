package com.taskcanvas.taskcanvas_backend.tache;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/taches")
public class TacheController {

    private final TacheRepository tacheRepository;

    public TacheController(TacheRepository tacheRepository) {
        this.tacheRepository = tacheRepository;
    }

    @GetMapping
    public List<Tache> getTaches(@RequestParam(required = false) UUID tableauId) {
        if (tableauId != null) {
            return tacheRepository.findByTableauId(tableauId);
        }
        return tacheRepository.findAll();
    }

    @PostMapping
    public Tache creerTache(@RequestBody Tache tache) {
        tache.setDateCreation(LocalDateTime.now());
        if (tache.getStatut() == null) {
            tache.setStatut("A_FAIRE");
        }
        return tacheRepository.save(tache);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Tache> mettreAJourTache(@PathVariable UUID id, @RequestBody Tache donneesModifiees) {
        return tacheRepository.findById(id)
                .map(tache -> {
                    tache.setTitre(donneesModifiees.getTitre());
                    tache.setDescription(donneesModifiees.getDescription());
                    tache.setCouleur(donneesModifiees.getCouleur());
                    tache.setStatut(donneesModifiees.getStatut());
                    return ResponseEntity.ok(tacheRepository.save(tache));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}