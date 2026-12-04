import { FEATURE_ORDER, type Reading } from "./crops";
import { demoPredict, fitFor, type Prediction } from "./predict";

/**
 * Optional live backend. Set NEXT_PUBLIC_API_URL to the FastAPI server
 * (for example http://127.0.0.1:8000) and the advisor calls POST /predict.
 * With nothing set, or if the call fails, the in-browser demo engine answers.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

type ApiResponse = {
  recommended_crop: string;
  confidence: number;
  top_3_predictions: { crop: string; probability: number }[];
};

export const hasLiveApi = Boolean(API_URL);

export async function recommend(reading: Reading): Promise<Prediction> {
  if (API_URL) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const body = Object.fromEntries(FEATURE_ORDER.map((k) => [k, reading[k]]));
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as ApiResponse;
        const fit = fitFor(data.recommended_crop, reading);
        return {
          crop: data.recommended_crop,
          confidence: data.confidence,
          top: data.top_3_predictions.map((t) => ({
            crop: t.crop,
            probability: t.probability,
          })),
          fit,
          insideCount: fit.filter((f) => f.status === "inside").length,
          source: "api",
        };
      }
    } catch {
      /* fall through to the demo engine */
    }
  }
  return demoPredict(reading);
}
