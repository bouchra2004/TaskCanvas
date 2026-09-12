# TaskCanvas

TaskCanvas est une application full-stack de gestion de tâches visuelles avec un canevas interactif (grille personnalisable, fusion de cellules) enrichie par un modèle de Machine Learning pour la prédiction de la durée des tâches et d'un système de sous-tâches.

## Architecture

- **Backend** : Java 17, Spring Boot, Spring Data JPA, Spring Security (JWT stateless), PostgreSQL 16, Flyway.
- **Microservice ML** : Python 3.11, FastAPI, scikit-learn 1.6.1, pandas, joblib, Uvicorn.
- **Frontend** : React (Vite), Tailwind CSS v4, react-konva, Zustand, react-router-dom, axios.
- **Infrastructure** : Docker, Docker Compose, GitHub Actions.

---

## Microservice de Prédiction ML (`prediction-service`)

### Prérequis au Build
Avant d'exécuter `docker compose up --build`, vous devez placer le fichier de modèle entraîné `best_model.pkl` dans le sous-dossier `prediction-service/` :
```bash
cp /chemin/vers/votre/best_model.pkl ./prediction-service/best_model.pkl
```

### Variables d'environnement
- `PREDICTION_SERVICE_URL` : URL du microservice de prédiction (par défaut `http://localhost:8000` en local, ou `http://prediction-service:8000` dans Docker Compose).

### Test du microservice ML

Vous pouvez tester l'endpoint de prédiction directement via `curl` :

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Développer le module de sous-tâches",
    "task_type": "Développement",
    "priority": "Haute",
    "complexity": "Moyenne",
    "estimated_duration_minutes": 60,
    "pomodoro_duration_minutes": 25,
    "estimated_pomodoros": 2,
    "number_of_subtasks": 4,
    "deadline_days_left": 3,
    "context": "Télétravail",
    "day_of_week": "Vendredi"
  }'
```

Réponse attendue :
```json
{
  "predicted_duration_minutes": 58
}
```

---

## Fonctionnalité Sous-Tâches

Les tâches supportent désormais un système de sous-tâches à un niveau.

### Endpoints REST Sous-Tâches
- `GET /api/taches/{tacheId}/sous-taches` : Liste les sous-tâches d'une tâche parente.
- `POST /api/taches/{tacheId}/sous-taches` : Crée une sous-tâche (`{ "titre": "..." }`).
- `PUT /api/sous-taches/{id}` : Met à jour une sous-tâche (`titre` et/ou `terminee`).
- `DELETE /api/sous-taches/{id}` : Supprime une sous-tâche.

---

## Démarrage rapide avec Docker Compose

```bash
docker compose up --build
```
- Frontend : `http://localhost:3000`
- Backend REST API : `http://localhost:8080`
- Microservice ML : `http://localhost:8000` (interne)
