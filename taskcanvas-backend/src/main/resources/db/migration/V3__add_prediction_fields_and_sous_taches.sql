ALTER TABLE tache
    ADD COLUMN priority VARCHAR(50),
    ADD COLUMN task_type VARCHAR(50),
    ADD COLUMN complexity VARCHAR(50),
    ADD COLUMN context VARCHAR(50),
    ADD COLUMN deadline DATE,
    ADD COLUMN predicted_duration_minutes INT,
    ADD COLUMN actual_duration_minutes INT;

CREATE TABLE sous_tache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tache_id UUID NOT NULL REFERENCES tache(id) ON DELETE CASCADE,
    titre VARCHAR(200) NOT NULL,
    terminee BOOLEAN NOT NULL DEFAULT FALSE,
    date_creation TIMESTAMP NOT NULL DEFAULT now()
);
