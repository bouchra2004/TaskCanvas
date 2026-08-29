package com.taskcanvas.taskcanvas_backend.template;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface TemplateTableauRepository extends JpaRepository<TemplateTableau, UUID> {
}