# Microservice de Prédiction ML (prediction-service)

Ce microservice FastAPI permet de prédire la durée réelle d'une tâche à partir d'un modèle Machine Learning scikit-learn entraîné (`best_model.pkl`).

## Instructions pour l'utilisation du modèle

1. Placer le fichier `best_model.pkl` directement dans le dossier `prediction-service/` avant d'exécuter `docker compose up --build`.
2. Le fichier `best_model.pkl` est ignoré par Git via `.gitignore`.

## Endpoints REST

- **GET /health** : Vérifie la santé du microservice et le statut de chargement du modèle.
- **POST /predict** : Prédit la durée réelle de la tâche en minutes.

### Exemple de payload POST /predict

```json
{
  "text": "Rédiger le rapport d'architecture",
  "task_type": "Rédaction",
  "priority": "Haute",
  "complexity": "Moyenne",
  "estimated_duration_minutes": 60,
  "pomodoro_duration_minutes": 25,
  "estimated_pomodoros": 2,
  "number_of_subtasks": 3,
  "deadline_days_left": 4,
  "context": "Bureau",
  "day_of_week": "Lundi"
}
```

Réponse :
```json
{
  "predicted_duration_minutes": 55
}
```
