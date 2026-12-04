export const SITE = {
  name: "Crop Recommendation System",
  repo: "https://github.com/Yriya1812/Crop_recommendation_system",
  dataset: "https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset",
  /** Credit line shown in the site footer. */
  credit: "Maintained by Riya Yadav.",
} as const;

export const SECTIONS = [
  { id: "top", label: "Surface", nav: "Home" },
  { id: "advisor", label: "Topsoil", nav: "Advisor" },
  { id: "crops", label: "Subsoil", nav: "Crops" },
  { id: "evidence", label: "Substratum", nav: "Evidence" },
  { id: "pipeline", label: "Bedrock", nav: "How it connects" },
] as const;
