import os
import logging
from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field
import pandas as pd
import joblib

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("prediction-service")

app = FastAPI(title="TaskCanvas ML Prediction Service", version="1.0.0")

MODEL_PATH = os.getenv("MODEL_PATH", "best_model.pkl")
model = None

@app.on_event("startup")
def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        try:
            model = joblib.load(MODEL_PATH)
            logger.info(f"Modèle chargé avec succès depuis {MODEL_PATH}")
        except Exception as e:
            logger.error(f"Erreur lors du chargement de {MODEL_PATH}: {e}")
    else:
        logger.warning(f"Le fichier {MODEL_PATH} est introuvable. Placer best_model.pkl dans le dossier du microservice.")

class TacheFeatures(BaseModel):
    text: str = Field(..., description="Titre + description")
    task_type: str = Field(..., description="Type de tâche")
    priority: str = Field(..., description="Priorité")
    complexity: str = Field(..., description="Complexité")
    estimated_duration_minutes: int = Field(..., description="Durée estimée en minutes")
    pomodoro_duration_minutes: int = Field(25, description="Durée Pomodoro en minutes")
    estimated_pomodoros: int = Field(..., description="Nombre de pomodoros estimés")
    number_of_subtasks: int = Field(..., description="Nombre de sous-tâches")
    deadline_days_left: int = Field(..., description="Jours restants avant l'échéance")
    context: str = Field(..., description="Contexte de travail")
    day_of_week: str = Field(..., description="Jour de la semaine")

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "model_loaded": model is not None
    }

@app.post("/predict")
def predict_duration(features: TacheFeatures):
    global model
    if model is None:
        if os.path.exists(MODEL_PATH):
            try:
                model = joblib.load(MODEL_PATH)
            except Exception as e:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail=f"Erreur de chargement du modèle: {str(e)}"
                )
        else:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Fichier modèle best_model.pkl non disponible"
            )

    try:
        data = {
            "text": [features.text],
            "task_type": [features.task_type],
            "priority": [features.priority],
            "complexity": [features.complexity],
            "estimated_duration_minutes": [features.estimated_duration_minutes],
            "pomodoro_duration_minutes": [features.pomodoro_duration_minutes],
            "estimated_pomodoros": [features.estimated_pomodoros],
            "number_of_subtasks": [features.number_of_subtasks],
            "deadline_days_left": [features.deadline_days_left],
            "context": [features.context],
            "day_of_week": [features.day_of_week]
        }
        df = pd.DataFrame(data)

        prediction = model.predict(df)
        predicted_val = int(round(float(prediction[0])))
        if predicted_val < 1:
            predicted_val = 1

        return {"predicted_duration_minutes": predicted_val}
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction: {e}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Erreur lors du calcul de la prédiction: {str(e)}"
        )
