"""
Pydantic schemas for the Crop Recommendation API.

Defines the shape and validation rules for incoming requests and outgoing responses,
so FastAPI can automatically validate input and generate accurate OpenAPI docs.
"""

from pydantic import BaseModel, Field


class CropFeatures(BaseModel):
    """
    Input schema for a single crop recommendation request.

    Value ranges (min/max) are loosely based on the training dataset's actual ranges,
    just to catch obviously invalid input (e.g. negative rainfall) rather than to be
    overly restrictive — real-world sensor readings can occasionally fall slightly
    outside the training data's observed range.
    """

    N: float = Field(
        ..., ge=0, le=200,
        description="Nitrogen content ratio in soil (kg/ha)",
        examples=[90],
    )
    P: float = Field(
        ..., ge=0, le=200,
        description="Phosphorus content ratio in soil (kg/ha)",
        examples=[42],
    )
    K: float = Field(
        ..., ge=0, le=210,
        description="Potassium content ratio in soil (kg/ha)",
        examples=[43],
    )
    temperature: float = Field(
        ..., ge=-10, le=60,
        description="Temperature in degrees Celsius",
        examples=[20.88],
    )
    humidity: float = Field(
        ..., ge=0, le=100,
        description="Relative humidity in %",
        examples=[82.0],
    )
    ph: float = Field(
        ..., ge=0, le=14,
        description="Soil pH value",
        examples=[6.5],
    )
    rainfall: float = Field(
        ..., ge=0, le=500,
        description="Rainfall in mm",
        examples=[202.94],
    )

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "N": 90, "P": 42, "K": 43,
                    "temperature": 20.88, "humidity": 82.0,
                    "ph": 6.5, "rainfall": 202.94,
                }
            ]
        }
    }


class CropProbability(BaseModel):
    """A single (crop, probability) pair, used in the top-N predictions list."""
    crop: str
    probability: float


class PredictionResponse(BaseModel):
    """Response schema for a crop recommendation prediction."""

    recommended_crop: str = Field(..., description="The single best-predicted crop")
    confidence: float = Field(..., description="Model's confidence in the top prediction (0-1)")
    top_3_predictions: list[CropProbability] = Field(
        ..., description="The 3 most likely crops with their probabilities"
    )


class HealthResponse(BaseModel):
    """Response schema for the /health endpoint."""
    status: str
    model_loaded: bool
    num_classes: int