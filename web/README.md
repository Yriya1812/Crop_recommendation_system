# Crop Recommendation System: web

The Next.js front end for the project. It deploys on Vercel as it is and needs no
server: a built-in demo engine answers in the browser. The full write-up, diagrams
and results are in the [repository README](../README.md).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run lint
```

## Use the real model (optional)

Run the FastAPI backend (`cd api && uvicorn main:app --port 8000`), then create
`.env.local` here:

```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

With no address, or if the call fails, the demo engine answers instead. On Vercel
the address must be `https://`.

## Deploy on Vercel

Import the repository and set **Root Directory** to `web`. No other settings are needed.

## Where things are

| Path | What it holds |
|---|---|
| `app/` | Page, layout, global CSS and the design tokens |
| `components/FieldScene.tsx` | The SVG field diorama driven by the seven readings |
| `components/Advisor.tsx`, `Report.tsx` | Sliders, scan animation and the field report |
| `components/CropLibrary.tsx` | The 22 crops, filters and the detail dialog with its radar chart |
| `components/Evidence.tsx`, `Pipeline.tsx` | Scorecard, charts, notebook figures, annotated pipeline |
| `lib/predict.ts` | Demo engine: a Gaussian classifier fitted to the project's 6,000 samples |
| `lib/api.ts` | Calls `POST /predict` when `NEXT_PUBLIC_API_URL` is set |
| `lib/results.ts` | Metrics copied from the executed notebook, and the real code snippets |
| `lib/data/*.json` | Per-crop statistics and importances, generated from the CSV and the saved model |
| `scripts/extract_model_facts.py` | Regenerates `lib/data` (needs only `numpy` and `joblib`) |
| `public/figures/` | The notebook's saved figures |

## Regenerating the data after retraining

```bash
python scripts/extract_model_facts.py .. lib/data
```
