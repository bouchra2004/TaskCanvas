package com.taskcanvas.taskcanvas_backend.tache;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface TacheRepository extends JpaRepository<Tache, UUID> {
    List<Tache> findByTableauId(UUID tableauId);
}