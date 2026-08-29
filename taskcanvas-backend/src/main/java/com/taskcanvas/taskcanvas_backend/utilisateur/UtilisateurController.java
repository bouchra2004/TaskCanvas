package com.taskcanvas.taskcanvas_backend.utilisateur;

import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
public class UtilisateurController {

    private final UtilisateurRepository utilisateurRepository;

    public UtilisateurController(UtilisateurRepository utilisateurRepository){
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping
    public List<Utilisateur> gettAllUtilisateurs(){
        return utilisateurRepository.findAll();
    }

    @PostMapping
    public Utilisateur creerUtilisateur(@RequestBody Utilisateur utilisateur){
        utilisateur.setDateCreation(LocalDateTime.now());
        return utilisateurRepository.save(utilisateur);
    }
}
