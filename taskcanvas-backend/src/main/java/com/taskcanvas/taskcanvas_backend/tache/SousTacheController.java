package com.taskcanvas.taskcanvas_backend.tache;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
public class SousTacheController {

    private final SousTacheRepository sousTacheRepository;

    public SousTacheController(SousTacheRepository sousTacheRepository) {
        this.sousTacheRepository = sousTacheRepository;
    }

    @GetMapping("/api/taches/{tacheId}/sous-taches")
    public List<SousTache> getSousTaches(@PathVariable UUID tacheId) {
        return sousTacheRepository.findByTacheId(tacheId);
    }

    @PostMapping("/api/taches/{tacheId}/sous-taches")
    public SousTache creerSousTache(@PathVariable UUID tacheId, @RequestBody SousTache sousTache) {
        sousTache.setTacheId(tacheId);
        sousTache.setTerminee(false);
        sousTache.setDateCreation(LocalDateTime.now());
        return sousTacheRepository.save(sousTache);
    }

    @PutMapping("/api/sous-taches/{id}")
    public ResponseEntity<SousTache> mettreAJourSousTache(@PathVariable UUID id, @RequestBody SousTache donneesModifiees) {
        return sousTacheRepository.findById(id)
                .map(sousTache -> {
                    if (donneesModifiees.getTitre() != null) {
                        sousTache.setTitre(donneesModifiees.getTitre());
                    }
                    if (donneesModifiees.getTerminee() != null) {
                        sousTache.setTerminee(donneesModifiees.getTerminee());
                    }
                    return ResponseEntity.ok(sousTacheRepository.save(sousTache));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/api/sous-taches/{id}")
    public ResponseEntity<Void> supprimerSousTache(@PathVariable UUID id) {
        if (sousTacheRepository.existsById(id)) {
            sousTacheRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
