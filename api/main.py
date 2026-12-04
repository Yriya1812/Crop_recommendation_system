"""
Crop Recommendation API — FastAPI backend.

Loads the trained model (Random Forest or XGBoost, whichever the notebook selected
as best) and the label encoder once at startup, and exposes a /predict endpoint that
takes soil/climate readings and returns the recommended crop.

Run locally with:
    uvicorn main:app --reload --port 8000

Then visit http://127.0.0.1:8000/docs for interactive Swagger UI docs.
"""

import os
from contextlib import asynccontextmanager

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schema import CropFeatures, PredictionResponse, CropProbability, HealthResponse

# ---------------------------------------------------------------------------
# Paths — resolved relative to this file so the API works regardless of the
# working directory it's launched from.
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "models", "crop_recommendation_model.pkl")
ENCODER_PATH = os.path.join(BASE_DIR, "..", "models", "label_encoder.pkl")

FEATURE_ORDER = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]

# Model + encoder are loaded into this dict at startup (see lifespan below) and
# reused across requests — loading them fresh on every request would be slow
# and unnecessary since they don't change at runtime.
ml_artifacts = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # --- Startup: load the model and encoder once ---
    if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODER_PATH):
        raise RuntimeError(
            f"Model files not found. Expected:\n  {MODEL_PATH}\n  {ENCODER_PATH}\n"
            "Run the training notebook first (notebooks/week5_crop_recommendation.ipynb)."
        )

    ml_artifacts["model"] = joblib.load(MODEL_PATH)
    ml_artifacts["encoder"] = joblib.load(ENCODER_PATH)
    print(f"Loaded model with {len(ml_artifacts['encoder'].classes_)} crop classes.")

    yield

    # --- Shutdown: nothing to clean up here, but this is where it would go ---
    ml_artifacts.clear()


app = FastAPI(
    title="Crop Recommendation API",
    description="Recommends the best crop to grow given soil nutrients (N, P, K) and climate conditions.",
    version="1.0.0",
    lifespan=lifespan,
)

# Allow the Streamlit frontend (running on a different port/origin) to call this API.
# In production, replace "*" with the actual frontend URL for tighter security.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["General"])
def root():
    """Simple landing endpoint — mostly useful to confirm the API is running."""
    return {
        "message": "Crop Recommendation API is running.",
        "docs": "/docs",
        "predict_endpoint": "/predict",
    }


@app.get("/health", response_model=HealthResponse, tags=["General"])
def health_check():
    """Health check endpoint — confirms the model is loaded and ready to serve predictions."""
    model_loaded = "model" in ml_artifacts and "encoder" in ml_artifacts
    return HealthResponse(
        status="ok" if model_loaded else "model not loaded",
        model_loaded=model_loaded,
        num_classes=len(ml_artifacts["encoder"].classes_) if model_loaded else 0,
    )


@app.post("/predict", response_model=PredictionResponse, tags=["Prediction"])
def predict_crop(features: CropFeatures):
    """
    Predict the best crop given soil and climate conditions.

    Returns the single best recommendation, the model's confidence in it, and the
    top-3 most likely crops with their probabilities (useful for showing alternatives
    in the frontend rather than a single hard answer).
    """
    if "model" not in ml_artifacts:
        raise HTTPException(status_code=503, detail="Model is not loaded yet.")

    model = ml_artifacts["model"]
    encoder = ml_artifacts["encoder"]

    # Build a single-row DataFrame in the exact column order the model was trained on
    input_df = pd.DataFrame([[getattr(features, col) for col in FEATURE_ORDER]], columns=FEATURE_ORDER)

    try:
        probabilities = model.predict_proba(input_df)[0]
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}")

    # Top-3 crops by predicted probability
    top_3_idx = probabilities.argsort()[::-1][:3]
    top_3 = [
        CropProbability(crop=encoder.classes_[i], probability=round(float(probabilities[i]), 4))
        for i in top_3_idx
    ]

    best_idx = top_3_idx[0]
    recommended_crop = encoder.classes_[best_idx]
    confidence = round(float(probabilities[best_idx]), 4)

    return PredictionResponse(
        recommended_crop=recommended_crop,
        confidence=confidence,
        top_3_predictions=top_3,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)