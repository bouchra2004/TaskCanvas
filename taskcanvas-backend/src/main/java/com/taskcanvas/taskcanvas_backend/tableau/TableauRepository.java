package com.taskcanvas.taskcanvas_backend.tableau;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface TableauRepository extends JpaRepository<Tableau, UUID> {
}