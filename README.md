<div align="center">

# 🌾 Crop Recommendation System

### What should this field grow?
Seven soil and weather readings go in. One of 22 crops comes out, with the odds for the runners-up.

<p>
  <img alt="Python" src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white">
  <img alt="scikit-learn" src="https://img.shields.io/badge/scikit--learn-Random_Forest-F7931E?logo=scikitlearn&logoColor=white">
  <img alt="XGBoost" src="https://img.shields.io/badge/XGBoost-compared-337AB7">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white">
  <img alt="Streamlit" src="https://img.shields.io/badge/Streamlit-dashboard-FF4B4B?logo=streamlit&logoColor=white">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Deploy on Vercel" src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white">
</p>
<p>
  <img alt="Test accuracy" src="https://img.shields.io/badge/test_accuracy-99.5%25-2f7a45">
  <img alt="Samples" src="https://img.shields.io/badge/samples-6%2C000-9a5b34">
  <img alt="Crops" src="https://img.shields.io/badge/crops-22-e3b23c">
  <img alt="Inputs" src="https://img.shields.io/badge/inputs-7_readings-4f9a5a">
  <a href="https://crop-recommendation-system-self.vercel.app/"><img alt="Live demo" src="https://img.shields.io/badge/live_demo-online-2f7a45?logo=vercel&logoColor=white"></a>
  <a href="https://github.com/Yriya1812/Crop_recommendation_system/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/Yriya1812/Crop_recommendation_system?color=241912"></a>
  <a href="https://github.com/Yriya1812/Crop_recommendation_system/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/Yriya1812/Crop_recommendation_system?style=flat&color=e3b23c"></a>
</p>

<a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYriya1812%2FCrop_recommendation_system&root-directory=web&project-name=crop-recommendation-system"><img alt="Deploy with Vercel" src="https://vercel.com/button"></a>

<br><br>

<img src="docs/screenshots/hero.jpg" alt="The landing page: a live cross-section of a field that changes as the model reads different crops" width="920">

</div>

<br>

> **Live demo:** [crop-recommendation-system-self.vercel.app](https://crop-recommendation-system-self.vercel.app/)

## Contents

[Overview](#overview) · [Screenshots](#screenshots) · [How everything connects](#how-everything-connects) · [One prediction, step by step](#one-prediction-step-by-step) · [Machine-learning pipeline](#machine-learning-pipeline) · [Results](#results) · [UML and data models](#uml-and-data-models) · [API](#api) · [The Next.js front end](#the-nextjs-front-end) · [Project structure](#project-structure) · [Getting started](#getting-started) · [Deploy](#deploy) · [Dataset](#dataset) · [Notes](#notes-and-troubleshooting) · [Credits](#credits)

---

## Overview

Choosing a crop is a decision about seven numbers: how much **nitrogen, phosphorus and potassium** the soil holds, its **pH**, and the local **temperature, humidity and rainfall**. This project learns that relationship from **6,000 labelled field samples** and turns it into a tool anyone can use.

| | |
|---|---|
| **Problem** | Multi-class classification: 7 numeric readings → 1 of 22 crops |
| **Models compared** | Random Forest and XGBoost, each tuned with `GridSearchCV` |
| **Winner** | Tuned Random Forest, **99.50 %** test accuracy, 200 trees |
| **Backend** | FastAPI with Pydantic validation, serving `/predict` and `/health` |
| **Interfaces** | A Streamlit dashboard and a Next.js site made for Vercel |
| **Explainability** | Every result shows where each reading sits inside the crop's usual range |

Everything below is connected: the dataset feeds the notebook, the notebook writes the model files, the API loads them, both front ends call the API, and the website also reads the same dataset statistics to draw its charts and run a demo engine without any server.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/advisor-report.jpg" alt="Advisor with the field cross-section and the field report"><br><sub><b>Advisor.</b> Sliders reshape the soil layers, sky, rain and pH probe. The report shows confidence, close calls and a fit check per reading.</sub></td>
    <td width="50%"><img src="docs/screenshots/crop-detail.jpg" alt="Crop detail with radar chart and range bars"><br><sub><b>Crop library.</b> Each of the 22 crops has a radar profile and usual ranges. One click sends its conditions to the advisor.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/evidence.jpg" alt="Random Forest against XGBoost scorecard and feature importance"><br><sub><b>Evidence.</b> Model scorecard, feature importance, correlation grid and the notebook's own figures.</sub></td>
    <td width="50%"><img src="docs/screenshots/pipeline.jpg" alt="Animated pipeline from dataset to interfaces with real code"><br><sub><b>Pipeline.</b> Dataset → notebook → saved model → API → interfaces, each stage with the real code that connects it.</sub></td>
  </tr>
</table>

## How everything connects

```mermaid
flowchart LR
    subgraph DATA["Data"]
        CSV[("Crop_recommendation.csv<br/>6,000 rows, 22 crops")]
        IMG["images/*.png<br/>6 notebook figures"]
    end
    subgraph TRAIN["Training: notebooks/"]
        NB["week5_crop_recommendation.ipynb<br/>EDA, split, train, tune, evaluate"]
    end
    subgraph ART["Artifacts: models/"]
        PKL[["crop_recommendation_model.pkl<br/>Random Forest, 200 trees"]]
        ENC[["label_encoder.pkl<br/>22 crop names"]]
    end
    subgraph API["Backend: api/"]
        MAIN["main.py<br/>FastAPI app"]
        SCH["schema.py<br/>Pydantic models"]
    end
    subgraph UI["Interfaces"]
        ST["Streamlit app<br/>app/streamlit_app.py"]
        WEB["Next.js site<br/>web/, hosted on Vercel"]
        ENG["Demo engine<br/>runs in the browser"]
    end
    FACTS["web/lib/data/*.json<br/>per-crop stats, importances"]

    CSV --> NB
    NB --> IMG
    NB --> PKL
    NB --> ENC
    PKL --> MAIN
    ENC --> MAIN
    SCH --> MAIN
    MAIN -- "POST /predict, GET /health" --> ST
    MAIN -. "optional: NEXT_PUBLIC_API_URL" .-> WEB
    CSV --> FACTS
    PKL --> FACTS
    FACTS --> ENG
    ENG --> WEB
    IMG --> WEB
    USER(["Farmer, student, reviewer"]) --> ST
    USER --> WEB
```

| Link | What travels along it |
|---|---|
| CSV → notebook | 6,000 rows, seven features and a `label` column |
| notebook → `models/` | The tuned Random Forest and the `LabelEncoder`, saved with `joblib` |
| `models/` → FastAPI | Loaded once at startup in a `lifespan` handler, then reused for every request |
| FastAPI → Streamlit | JSON over HTTP (`requests.post`) |
| FastAPI → Next.js | The same JSON, only when `NEXT_PUBLIC_API_URL` is set |
| CSV + model → `web/lib/data` | `web/scripts/extract_model_facts.py` re-derives every number the website shows |
| notebook → website | The six figures in `images/` are served from `web/public/figures` |

## One prediction, step by step

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as Next.js advisor
    participant ENG as Demo engine
    participant API as FastAPI predict
    participant V as Pydantic CropFeatures
    participant RF as Random Forest
    participant LE as LabelEncoder

    U->>UI: Move sliders, press Recommend a crop
    UI->>UI: Play the scan animation for at least 1.75 s
    alt NEXT_PUBLIC_API_URL is set
        UI->>API: POST the 7 readings as JSON
        API->>V: Validate ranges
        V-->>API: CropFeatures
        API->>RF: predict_proba on one DataFrame row
        RF-->>API: 22 probabilities
        API->>LE: Look up names for the top 3
        LE-->>API: Crop names
        API-->>UI: recommended_crop, confidence, top_3_predictions
    else No API, or no answer within 4 s
        UI->>ENG: demoPredict on the readings
        ENG-->>UI: crop, confidence, top 3
    end
    UI->>UI: Compare each reading with the crop's usual range
    UI-->>U: Crop sprouts in the field scene, report card opens
```

## Machine-learning pipeline

```mermaid
flowchart TD
    A["Load CSV<br/>6,000 x 8"] --> B["Check shape, dtypes,<br/>missing values, class balance"]
    B --> C["EDA<br/>distributions, boxplots, correlation"]
    C --> D["LabelEncoder<br/>on crop names"]
    D --> E["Stratified 80/20 split<br/>random_state 42"]
    E --> F1["Random Forest baseline<br/>200 trees"]
    E --> F2["XGBoost baseline<br/>200 rounds, depth 6"]
    F1 --> G["Evaluate: accuracy, macro P/R/F1,<br/>confusion matrix, 5-fold CV"]
    F2 --> G
    G --> H1["GridSearchCV, Random Forest<br/>18 combinations x 5 folds"]
    G --> H2["GridSearchCV, XGBoost<br/>27 combinations x 5 folds"]
    H1 --> I{"Higher tuned<br/>test accuracy?"}
    H2 --> I
    I -- "Random Forest 99.50%" --> J["Save with joblib"]
    I -. "XGBoost 99.00%" .-> X["Not used"]
    J --> K["models/*.pkl"]
```

| Step | Approach |
|---|---|
| Preprocessing | Target label-encoded; stratified 80/20 train/test split (4,800 / 1,200 rows) |
| Scaling | Not applied. Random Forest and XGBoost are tree-based and scale-invariant |
| Baselines | Random Forest (200 trees) and XGBoost (200 rounds, depth 6, learning rate 0.1) |
| Evaluation | Accuracy, macro precision / recall / F1, confusion matrix, 5-fold stratified CV |
| Tuning | RF: `n_estimators` × `max_depth` × `min_samples_split`. XGBoost: `n_estimators` × `max_depth` × `learning_rate` |
| Final model | Chosen automatically by held-out accuracy: **Random Forest**, `n_estimators=200`, `max_depth=None`, `min_samples_split=5` |

## Results

All figures come straight from the executed notebook cells.

| Metric | Random Forest | XGBoost |
|---|---:|---:|
| Test accuracy (baseline) | **99.58 %** | 99.25 % |
| Precision, macro | **99.61 %** | 99.25 % |
| Recall, macro | **99.58 %** | 99.25 % |
| F1, macro | **99.58 %** | 99.25 % |
| 5-fold CV accuracy | **99.38 %** (±0.29) | 99.30 % (±0.53) |
| **Tuned test accuracy** | **99.50 %** ← final model | 99.00 % |

Best parameters found: Random Forest `{max_depth: None, min_samples_split: 5, n_estimators: 200}`, XGBoost `{learning_rate: 0.2, max_depth: 3, n_estimators: 100}`.

### What the final forest looks at

Importances read from the 200 trees of the saved model:

| Reading | Share | |
|---|---:|---|
| Rainfall | 22.8 % | `██████████████████████` |
| Humidity | 21.1 % | `█████████████████████` |
| Potassium (K) | 18.2 % | `██████████████████` |
| Phosphorus (P) | 15.2 % | `███████████████` |
| Nitrogen (N) | 10.5 % | `██████████` |
| Temperature | 7.2 % | `███████` |
| Soil pH | 5.1 % | `█████` |

Water decides most: rainfall and humidity together carry **44 %** of the model's weight.

### Notebook figures

| | |
|---|---|
| ![Class balance](images/class_balance.png) | ![Feature distributions](images/feature_distributions.png) |
| ![Correlation heatmap](images/correlation_heatmap.png) | ![Feature importance](images/feature_importance.png) |

![Confusion matrix, Random Forest and XGBoost](images/confusion_matrix.png)

![Feature ranges by crop](images/feature_by_crop_boxplots.png)

## UML and data models

### Class diagram

```mermaid
classDiagram
    direction LR
    class CropFeatures {
        <<Pydantic model>>
        +float N
        +float P
        +float K
        +float temperature
        +float humidity
        +float ph
        +float rainfall
    }
    class CropProbability {
        <<Pydantic model>>
        +str crop
        +float probability
    }
    class PredictionResponse {
        <<Pydantic model>>
        +str recommended_crop
        +float confidence
        +list~CropProbability~ top_3_predictions
    }
    class HealthResponse {
        <<Pydantic model>>
        +str status
        +bool model_loaded
        +int num_classes
    }
    class FastAPIApp {
        <<api/main.py>>
        -dict ml_artifacts
        +root() dict
        +health_check() HealthResponse
        +predict_crop(features) PredictionResponse
    }
    class RandomForestClassifier {
        <<scikit-learn>>
        +int n_estimators
        +int min_samples_split
        +predict_proba(X) ndarray
    }
    class LabelEncoder {
        <<scikit-learn>>
        +ndarray classes_
        +inverse_transform(y) ndarray
    }
    class StreamlitApp {
        <<app/streamlit_app.py>>
        +str API_URL
        +sidebar_status()
        +predict_button()
    }
    class NextAdvisor {
        <<web/components/Advisor.tsx>>
        +Reading values
        +Prediction result
        +run(values)
    }
    class DemoEngine {
        <<web/lib/predict.ts>>
        +scoreAll(reading) list~Ranked~
        +demoPredict(reading) Prediction
    }

    FastAPIApp ..> CropFeatures : validates
    FastAPIApp ..> PredictionResponse : returns
    FastAPIApp ..> HealthResponse : returns
    PredictionResponse "1" *-- "3" CropProbability
    FastAPIApp --> RandomForestClassifier : joblib.load
    FastAPIApp --> LabelEncoder : joblib.load
    StreamlitApp ..> FastAPIApp : HTTP POST
    NextAdvisor ..> FastAPIApp : optional HTTP POST
    NextAdvisor --> DemoEngine : fallback
```

### Entity-relationship diagram

```mermaid
erDiagram
    CROP ||--o{ SAMPLE : "labels 272 or 273"
    SAMPLE }o--|| MODEL : "trains"
    REQUEST ||--|| PREDICTION : "produces"
    MODEL ||--o{ PREDICTION : "answers"
    PREDICTION ||--|{ RANKED_CROP : "lists top 3"
    CROP ||--o{ RANKED_CROP : "appears as"

    CROP {
        string name PK
        string category
    }
    SAMPLE {
        float N "kg per ha"
        float P "kg per ha"
        float K "kg per ha"
        float temperature "degrees C"
        float humidity "percent"
        float ph "0 to 14"
        float rainfall "mm"
        string label FK
    }
    MODEL {
        string kind "Random Forest"
        int n_estimators "200"
        float test_accuracy "0.9950"
    }
    REQUEST {
        float N
        float P
        float K
        float temperature
        float humidity
        float ph
        float rainfall
    }
    PREDICTION {
        string recommended_crop FK
        float confidence "0 to 1"
    }
    RANKED_CROP {
        string crop FK
        float probability
    }
```

### Who uses what

```mermaid
flowchart LR
    F(["Farmer or agronomist"])
    S(["Student or reviewer"])
    D(["Developer"])
    subgraph SYS["Crop Recommendation System"]
        U1(["Describe a field with 7 readings"])
        U2(["Get a crop, its confidence and runners-up"])
        U3(["See where each reading falls in the usual range"])
        U4(["Browse the 22 crops and their ranges"])
        U5(["Inspect model metrics and notebook figures"])
        U6(["Call POST /predict"])
        U7(["Retrain the model in the notebook"])
    end
    F --> U1
    F --> U4
    S --> U4
    S --> U5
    D --> U6
    D --> U7
    U1 -. include .-> U2
    U2 -. include .-> U3
```

### Advisor states

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Idle : move sliders or pick a preset
    Idle --> Scanning : Recommend a crop
    Scanning --> Report : answer arrives and 1.75 s have passed
    Report --> Updating : a slider moves
    Updating --> Report : new answer after a 220 ms pause
    Report --> Scanning : Run it again
```

## API

Interactive docs are served at `http://127.0.0.1:8000/docs` (Swagger UI) once the backend is running.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | Confirms the API is running |
| `GET` | `/health` | `{status, model_loaded, num_classes}` |
| `POST` | `/predict` | Recommends a crop for one set of readings |

**Request**

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"N":90,"P":42,"K":43,"temperature":20.88,"humidity":82,"ph":6.5,"rainfall":202.94}'
```

**Response** (real output of the saved model for that input)

```json
{
  "recommended_crop": "rice",
  "confidence": 0.9851,
  "top_3_predictions": [
    { "crop": "rice",   "probability": 0.9851 },
    { "crop": "jute",   "probability": 0.0134 },
    { "crop": "coffee", "probability": 0.0015 }
  ]
}
```

**Validation.** Out-of-range input is rejected with HTTP 422 before it reaches the model.

| Field | Meaning | API accepts | Seen in the data |
|---|---|---|---|
| `N` | Nitrogen, kg/ha | 0 – 200 | 0 – 142 |
| `P` | Phosphorus, kg/ha | 0 – 200 | 3.8 – 146.2 |
| `K` | Potassium, kg/ha | 0 – 210 | 4.5 – 205.5 |
| `temperature` | °C | −10 – 60 | 7.2 – 44.7 |
| `humidity` | % | 0 – 100 | 14.0 – 100.5 |
| `ph` | Soil pH | 0 – 14 | 3.2 – 10.3 |
| `rainfall` | mm | 0 – 500 | 19.7 – 304.4 |

## The Next.js front end

The site in [`web/`](web) is built to deploy on Vercel as-is. It needs no server, no environment variables and no data files at runtime.

**Design idea.** The page is a soil core sample. You scroll *down through the ground*: the gauge on the left edge is both the navigation and the depth readout, and each section is a soil horizon (surface, topsoil, subsoil, substratum, bedrock) with an organic strata edge between them.

**The field diorama.** One SVG scene carries the whole idea and is driven by the same seven numbers as the model:

| Reading | What it changes in the scene |
|---|---|
| Nitrogen, phosphorus, potassium | Thickness of the three soil layers |
| Temperature | Sky colour, sun size and warmth |
| Humidity | Haze, cloud cover, grass height |
| Rainfall | Number of falling drops, cloud darkness |
| pH | Position of the litmus probe along its red-to-violet scale |
| Result | The recommended crop grows out of the ground, roots scale with the nutrients |

**What you can do on the page**

- Start from a preset (rice paddy, apple orchard…) or the **Surprise me** button, which samples a believable field around a random crop's real spread
- Press **Recommend a crop** for the scan animation and the field report; afterwards the report follows the sliders live
- See each reading against the crop's usual range (the middle 80 % of its samples), with plain-language gaps
- Browse the 22 crops, filter by type, open a radar profile and send its conditions to the advisor
- Read the scorecard, feature importances, correlation grid and the notebook figures
- Step through the pipeline and read the real code at every stage

**About the demo engine.** So the site works with nothing behind it, the browser runs a small Gaussian classifier fitted to the same 6,000 samples. It is **not** the Random Forest: it agrees with the saved forest on **99.4 %** of the samples, and its confidence is scaled (temperature 2.06) so its average matches the forest's own, 97.9 %. The report says which one answered. To use the real model, point the site at the API:

```bash
# web/.env.local
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

If that address is unset or unreachable, the demo engine answers instead.

```mermaid
flowchart TB
    subgraph PAGE["app/page.tsx"]
        SS[SmoothScroll]
        NAV[Nav]
        DG[DepthGauge]
        H[Hero]
        A[Advisor]
        CL[CropLibrary]
        EV[Evidence]
        PL[Pipeline]
        FT[Footer]
    end
    FS["FieldScene<br/>SVG diorama"]
    RP[Report]
    API["lib/api.ts"]
    PRED["lib/predict.ts<br/>demo engine"]
    DATA[("lib/data/*.json")]
    FIG["public/figures"]
    RES["lib/results.ts<br/>notebook numbers, real code"]
    FASTAPI[("FastAPI backend")]

    H --> FS
    A --> FS
    A --> RP
    A --> API
    API -- "NEXT_PUBLIC_API_URL" --> FASTAPI
    API -- "fallback" --> PRED
    PRED --> DATA
    CL --> DATA
    EV --> DATA
    EV --> FIG
    EV --> RES
    PL --> RES
    CL -- "advisor:load event" --> A
    RP -- "library:open event" --> CL
```

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, [Motion](https://motion.dev) for animation, [Lenis](https://lenis.darkroom.engineering) for smooth scrolling. Type: Bricolage Grotesque and Newsreader. Reduced-motion settings are respected, controls are keyboard-reachable, and the layout works from phone width up.

## Project structure

```text
.
├── README.md
├── requirements.txt              # Python dependencies (notebook, API, Streamlit)
├── config.toml                   # Streamlit theme values (copy into .streamlit/ to apply)
├── data/
│   └── Crop_recommendation.csv   # 6,000 rows, 22 crops, 7 features
├── notebooks/
│   └── week5_crop_recommendation.ipynb   # EDA, training, tuning, evaluation
├── models/
│   ├── crop_recommendation_model.pkl     # Tuned Random Forest, 200 trees
│   └── label_encoder.pkl                 # Integer ↔ crop name
├── images/                       # Six figures saved by the notebook
├── api/
│   ├── main.py                   # FastAPI app: /, /health, /predict
│   └── schema.py                 # Pydantic request and response models
├── app/
│   └── streamlit_app.py          # Streamlit dashboard
├── web/                          # Next.js site (deploy this folder on Vercel)
│   ├── app/                      # layout, page, global styles and design tokens
│   ├── components/               # Hero, Advisor, FieldScene, Report, CropLibrary,
│   │                             # Evidence, Pipeline, Nav, DepthGauge, Footer, …
│   ├── lib/                      # crops, predict (demo engine), api, scene, results
│   │   └── data/                 # model-facts.json, crop-stats.json (generated)
│   ├── public/figures/           # Notebook figures served by the site
│   └── scripts/
│       └── extract_model_facts.py    # Regenerates lib/data from the CSV and the model
├── docs/screenshots/             # Images used in this README
└── .devcontainer/                # Codespaces setup
```

## Getting started

### 1. Python side: notebook, API, Streamlit

```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Retraining is optional because a trained model is included. To retrain:

```bash
jupyter notebook notebooks/week5_crop_recommendation.ipynb
```

Start the API, then the dashboard in a second terminal:

```bash
cd api && uvicorn main:app --reload --port 8000
cd app && streamlit run streamlit_app.py        # set CROP_API_URL to use another address
```

### 2. Next.js site

```bash
cd web
npm install
npm run dev                       # http://localhost:3000
```

Production check: `npm run build && npm start`. To use the live model, create `web/.env.local` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` and keep the API running.

### 3. Regenerate the site's data (optional)

Only needed after retraining. It needs just `numpy` and `joblib`:

```bash
python web/scripts/extract_model_facts.py . web/lib/data
```

## Deploy

```mermaid
flowchart LR
    DEV["git push to main"] --> GH[("GitHub<br/>Yriya1812/Crop_recommendation_system")]
    GH -- "Root Directory: web" --> VER["Vercel build<br/>next build"]
    VER --> CDN(["Static site on the Vercel CDN"])
    GH -. "optional" .-> HOST["Any Python host<br/>cd api, uvicorn main:app"]
    HOST -. "NEXT_PUBLIC_API_URL" .-> CDN
```

1. Click **Deploy with Vercel** at the top, or import the repository in Vercel yourself.
2. Set **Root Directory** to `web`. Vercel detects Next.js and needs no other settings.
3. Deploy. The site works immediately with the built-in demo engine.
4. *Optional:* host `api/` somewhere that runs Python, then add `NEXT_PUBLIC_API_URL` (an **https** address) in Vercel's environment variables and redeploy. A secure page cannot call an insecure API, so plain `http://` addresses only work on your own machine.

## Dataset

**Crop Recommendation Dataset**, from [Kaggle (atharvaingle)](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset). The CSV in this repository holds **6,000 rows**, with 272 or 273 samples for each of the 22 crops, no missing values, and these columns:

| Column | Description | Unit |
|---|---|---|
| `N`, `P`, `K` | Nitrogen, phosphorus and potassium content of the soil | kg/ha |
| `temperature` | Average air temperature | °C |
| `humidity` | Relative humidity | % |
| `ph` | Soil pH | 0 – 14 |
| `rainfall` | Rainfall | mm |
| `label` | The crop (target) | 22 classes |

**The 22 crops:** apple, banana, black gram, chickpea, coconut, coffee, cotton, grapes, jute, kidney beans, lentil, maize, mango, moth beans, mung bean, muskmelon, orange, papaya, pigeon peas, pomegranate, rice, watermelon.

## Notes and troubleshooting

- **scikit-learn version.** The saved model was written with scikit-learn **1.7.2**. `requirements.txt` allows `>=1.3`, and loading a pickle with a different version can raise a warning or fail. If the API refuses to start, install `scikit-learn==1.7.2` or retrain the model with the notebook.
- **Run uvicorn from `api/`.** `main.py` imports `schema` directly, so start it with `cd api && uvicorn main:app`.
- **CORS.** The API allows every origin (`*`) so the dashboard and the website can call it. Restrict it to your real front-end address before exposing it publicly.
- **Streamlit theme.** The theme file in the repository root is named `config.toml`; Streamlit only reads it from a `.streamlit/` folder.
- **A demonstration, not advice.** The model learns from one dataset. Real decisions also depend on soil tests, seed availability, markets and local advice.

## Credits

- **Repository owner and maintainer:** Riya Yadav ([@Yriya1812](https://github.com/Yriya1812)).
- **Dataset:** [Crop Recommendation Dataset](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset) published on Kaggle by the user atharvaingle.
- **Next.js front end, data extraction script and this documentation** were added in this repository.
- Libraries: scikit-learn, XGBoost, FastAPI, Pydantic, Streamlit, Next.js, React, Tailwind CSS, Motion, Lenis.
