export interface ModelOption {
  id: string;
  label: string;
  description?: string;
}

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    description: "Stable, fast, and part of the free tier.",
  },
  {
    id: "gemini-3-flash-preview",
    label: "Gemini 3 Flash (preview)",
    description: "Latest preview flash model.",
  },
  {
    id: "gemini-3-pro-preview",
    label: "Gemini 3 Pro (preview)",
    description: "More capable preview model.",
  }
];

export const DEFAULT_MODEL_ID = MODEL_OPTIONS[0]?.id ?? "gemini-2.5-flash";


