from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "model_loaded" in data

def test_predict_endpoint_validation_error():
    # Payload incomplet (manque des champs obligatoires)
    invalid_payload = {
        "text": "Tâche incomplète"
    }
    response = client.post("/predict", json=invalid_payload)
    assert response.status_code == 422

def test_predict_endpoint_structure():
    valid_payload = {
        "text": "Rédiger documentation",
        "task_type": "Rédaction",
        "priority": "Haute",
        "complexity": "Moyenne",
        "estimated_duration_minutes": 45,
        "pomodoro_duration_minutes": 25,
        "estimated_pomodoros": 2,
        "number_of_subtasks": 1,
        "deadline_days_left": 5,
        "context": "Bureau",
        "day_of_week": "Lundi"
    }
    response = client.post("/predict", json=valid_payload)
    # Si le modèle .pkl n'est pas encore présent localement lors du test, renvoie 503 Service Unavailable, sinon 200
    assert response.status_code in [200, 503]
