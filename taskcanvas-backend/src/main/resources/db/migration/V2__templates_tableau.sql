CREATE TABLE template_tableau (
                                  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                  nom VARCHAR(100) NOT NULL,
                                  description VARCHAR(255),
                                  categorie VARCHAR(50),
                                  icone VARCHAR(50),
                                  structure JSONB NOT NULL
);

INSERT INTO template_tableau (nom, description, categorie, icone, structure) VALUES
                                                                                 (
                                                                                     'Suivi hebdomadaire',
                                                                                     'Coche tes habitudes jour après jour',
                                                                                     'productivite',
                                                                                     'CalendarCheck',
                                                                                     '{
                                                                                       "version": 1,
                                                                                       "grille": {
                                                                                         "lignes": [
                                                                                           {"id": "row-1", "hauteur": 60, "label": "Habitude 1"},
                                                                                           {"id": "row-2", "hauteur": 60, "label": "Habitude 2"},
                                                                                           {"id": "row-3", "hauteur": 60, "label": "Habitude 3"}
                                                                                         ],
                                                                                         "colonnes": [
                                                                                           {"id": "col-1", "largeur": 70, "label": "LUN"},
                                                                                           {"id": "col-2", "largeur": 70, "label": "MAR"},
                                                                                           {"id": "col-3", "largeur": 70, "label": "MER"},
                                                                                           {"id": "col-4", "largeur": 70, "label": "JEU"},
                                                                                           {"id": "col-5", "largeur": 70, "label": "VEN"},
                                                                                           {"id": "col-6", "largeur": 70, "label": "SAM"},
                                                                                           {"id": "col-7", "largeur": 70, "label": "DIM"}
                                                                                         ]
                                                                                       },
                                                                                       "cellules": [
                                                                                         {"id": "cell-row-1-col-1", "ligneId": "row-1", "colonneId": "col-1", "rowSpan": 1, "colSpan": 1, "type": "checkbox", "coche": false},
                                                                                         {"id": "cell-row-1-col-2", "ligneId": "row-1", "colonneId": "col-2", "rowSpan": 1, "colSpan": 1, "type": "checkbox", "coche": false},
                                                                                         {"id": "cell-row-2-col-1", "ligneId": "row-2", "colonneId": "col-1", "rowSpan": 1, "colSpan": 1, "type": "checkbox", "coche": false}
                                                                                       ]
                                                                                     }'
                                                                                 ),
                                                                                 (
                                                                                     'Matrice d''Eisenhower',
                                                                                     'Priorise selon urgence et importance',
                                                                                     'planning',
                                                                                     'LayoutGrid',
                                                                                     '{
                                                                                       "version": 1,
                                                                                       "grille": {
                                                                                         "lignes": [
                                                                                           {"id": "row-1", "hauteur": 200, "label": "Urgent"},
                                                                                           {"id": "row-2", "hauteur": 200, "label": "Pas urgent"}
                                                                                         ],
                                                                                         "colonnes": [
                                                                                           {"id": "col-1", "largeur": 250, "label": "Important"},
                                                                                           {"id": "col-2", "largeur": 250, "label": "Pas important"}
                                                                                         ]
                                                                                       },
                                                                                       "cellules": []
                                                                                     }'
                                                                                 ),
                                                                                 (
                                                                                     'Planning journalier',
                                                                                     'Organise tes heures de la journée',
                                                                                     'planning',
                                                                                     'Clock',
                                                                                     '{
                                                                                       "version": 1,
                                                                                       "grille": {
                                                                                         "lignes": [
                                                                                           {"id": "row-1", "hauteur": 60, "label": "8h - 10h"},
                                                                                           {"id": "row-2", "hauteur": 60, "label": "10h - 12h"},
                                                                                           {"id": "row-3", "hauteur": 60, "label": "14h - 16h"},
                                                                                           {"id": "row-4", "hauteur": 60, "label": "16h - 18h"}
                                                                                         ],
                                                                                         "colonnes": [
                                                                                           {"id": "col-1", "largeur": 300, "label": "Tâche"}
                                                                                         ]
                                                                                       },
                                                                                       "cellules": []
                                                                                     }'
                                                                                 ),
                                                                                 (
                                                                                     'Tableau vide',
                                                                                     'Pars de zéro et construis à ta façon',
                                                                                     'vierge',
                                                                                     'Plus',
                                                                                     '{
                                                                                       "version": 1,
                                                                                       "grille": {
                                                                                         "lignes": [
                                                                                           {"id": "row-1", "hauteur": 100, "label": "Ligne 1"},
                                                                                           {"id": "row-2", "hauteur": 100, "label": "Ligne 2"}
                                                                                         ],
                                                                                         "colonnes": [
                                                                                           {"id": "col-1", "largeur": 180, "label": "Colonne 1"},
                                                                                           {"id": "col-2", "largeur": 180, "label": "Colonne 2"},
                                                                                           {"id": "col-3", "largeur": 180, "label": "Colonne 3"}
                                                                                         ]
                                                                                       },
                                                                                       "cellules": []
                                                                                     }'
                                                                                 );