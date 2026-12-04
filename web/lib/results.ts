/**
 * Numbers below are copied from the executed cells of
 * notebooks/week5_crop_recommendation.ipynb (6,000 rows, stratified 80/20 split,
 * random_state=42). Nothing here is estimated.
 */
export const SCORECARD = [
  { metric: "Test accuracy", detail: "Baseline models on 1,200 held-out rows", rf: 99.58, xgb: 99.25 },
  { metric: "Precision, macro", detail: "Averaged across all 22 crops", rf: 99.61, xgb: 99.25 },
  { metric: "Recall, macro", detail: "Averaged across all 22 crops", rf: 99.58, xgb: 99.25 },
  { metric: "F1 score, macro", detail: "Averaged across all 22 crops", rf: 99.58, xgb: 99.25 },
  { metric: "5-fold cross-validation", detail: "Random Forest ±0.29, XGBoost ±0.53", rf: 99.38, xgb: 99.3 },
  { metric: "Tuned test accuracy", detail: "After GridSearchCV; this picks the final model", rf: 99.5, xgb: 99.0 },
] as const;

export const AXIS = { min: 98.5, max: 100 } as const;

export const FIGURES = [
  { id: "class_balance", title: "Class balance", file: "class_balance.png", w: 1800, h: 900, note: "272 or 273 samples for every crop, so no resampling or class weights were needed." },
  { id: "feature_distributions", title: "Distributions", file: "feature_distributions.png", w: 2250, h: 1800, note: "How each of the seven readings is spread across the whole dataset." },
  { id: "feature_by_crop_boxplots", title: "Ranges by crop", file: "feature_by_crop_boxplots.png", w: 2400, h: 3300, note: "Each crop sits in its own band for several readings. This is the signal the model learns." },
  { id: "correlation_heatmap", title: "Correlation", file: "correlation_heatmap.png", w: 1200, h: 900, note: "Checking the seven readings for redundancy before modelling." },
  { id: "confusion_matrix", title: "Confusion matrix", file: "confusion_matrix.png", w: 3300, h: 1350, note: "Random Forest and XGBoost on the held-out set. Almost everything sits on the diagonal." },
  { id: "feature_importance", title: "Feature importance", file: "feature_importance.png", w: 2400, h: 900, note: "Which readings drive each tuned model's recommendations." },
] as const;

export type Step = {
  id: string;
  title: string;
  where: string;
  blurb: string;
  lang: "csv" | "python" | "json" | "ts";
  code: string;
};

export const PIPELINE: Step[] = [
  {
    id: "data",
    title: "Dataset",
    where: "data/Crop_recommendation.csv",
    blurb: "6,000 labelled field samples. Seven numeric readings and the crop that grew there.",
    lang: "csv",
    code: `N,P,K,temperature,humidity,ph,rainfall,label
116.94,45.03,16.25,24.12,78.05,6.30,82.63,cotton
10.0,37.0,22.0,28.73,89.13,7.07,58.53,mungbean
10.65,142.01,197.78,23.46,92.79,5.93,116.47,apple`,
  },
  {
    id: "notebook",
    title: "Notebook",
    where: "notebooks/week5_crop_recommendation.ipynb",
    blurb: "Explore, split 80/20 with stratification, train two forests of trees, then tune both.",
    lang: "python",
    code: `X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

rf_grid_search = GridSearchCV(
    RandomForestClassifier(random_state=42, n_jobs=-1),
    param_grid=rf_param_grid, cv=5, scoring="accuracy",
)
rf_grid_search.fit(X_train, y_train)`,
  },
  {
    id: "model",
    title: "Saved model",
    where: "models/crop_recommendation_model.pkl",
    blurb: "The winner, a tuned Random Forest, is saved with its label encoder so the API never retrains.",
    lang: "python",
    code: `# Random Forest (tuned): 200 trees, unlimited depth, min_samples_split=5
joblib.dump(final_model, "../models/crop_recommendation_model.pkl")
joblib.dump(label_encoder, "../models/label_encoder.pkl")`,
  },
  {
    id: "api",
    title: "FastAPI",
    where: "api/main.py",
    blurb: "Validates the seven readings with Pydantic, runs predict_proba, and returns the top three crops.",
    lang: "json",
    code: `POST /predict
{ "N": 90, "P": 42, "K": 43, "temperature": 20.88,
  "humidity": 82.0, "ph": 6.5, "rainfall": 202.94 }

200 OK
{ "recommended_crop": "rice",
  "confidence": 0.9851,
  "top_3_predictions": [
    { "crop": "rice",   "probability": 0.9851 },
    { "crop": "jute",   "probability": 0.0134 },
    { "crop": "coffee", "probability": 0.0015 }
  ] }`,
  },
  {
    id: "ui",
    title: "Interfaces",
    where: "app/streamlit_app.py  and  web/",
    blurb: "Streamlit calls the API with requests. This Next.js site can too, and works alone with its demo engine.",
    lang: "ts",
    code: `// web/lib/api.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL;

const res = await fetch(\`\${API_URL}/predict\`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(reading),
});
// no API_URL, or the call fails: the in-browser engine answers`,
  },
];
