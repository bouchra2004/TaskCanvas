package com.taskcanvas.taskcanvas_backend.template;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/templates")
public class TemplateTableauController {

    private final TemplateTableauRepository templateRepository;

    public TemplateTableauController(TemplateTableauRepository templateRepository) {
        this.templateRepository = templateRepository;
    }

    @GetMapping
    public List<TemplateTableau> getAllTemplates() {
        return templateRepository.findAll();
    }
}