CREATE TABLE utilisateur (
                             id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                             nom VARCHAR(100) NOT NULL,
                             email VARCHAR(150) NOT NULL UNIQUE,
                             mot_de_passe_hash VARCHAR(255) NOT NULL,
                             date_creation TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE tableau (
                         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                         nom VARCHAR(100) NOT NULL,
                         utilisateur_id UUID NOT NULL REFERENCES utilisateur(id),
                         structure JSONB NOT NULL DEFAULT '{}',
                         date_creation TIMESTAMP NOT NULL DEFAULT now(),
                         date_modification TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE tache (
                       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                       tableau_id UUID NOT NULL REFERENCES tableau(id),
                       cellule_id VARCHAR(50) NOT NULL,
                       titre VARCHAR(200) NOT NULL,
                       description TEXT,
                       couleur VARCHAR(20),
                       statut VARCHAR(20) NOT NULL DEFAULT 'A_FAIRE',
                       date_creation TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE session_pomodoro (
                                  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                  tache_id UUID NOT NULL REFERENCES tache(id),
                                  date_debut TIMESTAMP NOT NULL,
                                  date_fin TIMESTAMP,
                                  duree_travail INT NOT NULL DEFAULT 25,
                                  duree_pause INT NOT NULL DEFAULT 5,
                                  statut VARCHAR(20) NOT NULL DEFAULT 'EN_COURS'
);