package com.taskcanvas.taskcanvas_backend.tache;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/taches")
public class TacheController {

    private final TacheService tacheService;

    public TacheController(TacheService tacheService) {
        this.tacheService = tacheService;
    }

    @GetMapping
    public List<Tache> getTaches(@RequestParam(required = false) UUID tableauId) {
        return tacheService.getTaches(tableauId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tache> getTacheParId(@PathVariable UUID id) {
        return tacheService.getTacheParId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Tache creerTache(@RequestBody Tache tache) {
        return tacheService.creerTache(tache);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Tache> mettreAJourTache(@PathVariable UUID id, @RequestBody Tache donneesModifiees) {
        return tacheService.mettreAJourTache(id, donneesModifiees)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}