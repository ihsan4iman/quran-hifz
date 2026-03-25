"use client";

export type AiMode = "auto" | "local" | "cloud";

export interface AppSettings {
  fontSize: "small" | "medium" | "large";
  reciterId: string;
  dailyGoal: number;
  translationLang: string;
  aiServerUrl: string;
  aiMode: AiMode;
  openaiApiKey: string;
}

const SETTINGS_KEY = "quran-hifz-settings";

const defaults: AppSettings = {
  fontSize: "medium",
  reciterId: "mishary",
  dailyGoal: 5,
  translationLang: "en",
  aiServerUrl: "http://localhost:8000",
  aiMode: "auto",
  openaiApiKey: "",
};

export function getSettings(): AppSettings {
  if (typeof window === "undefined") return defaults;
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (!stored) return defaults;
    return { ...defaults, ...JSON.parse(stored) };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings: Partial<AppSettings>): AppSettings {
  const current = getSettings();
  const updated = { ...current, ...settings };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
  window.dispatchEvent(
    new CustomEvent("settings-changed", { detail: updated })
  );
  return updated;
}

export function getFontSizeClass(size: AppSettings["fontSize"]): string {
  switch (size) {
    case "small":
      return "text-2xl";
    case "medium":
      return "text-3xl";
    case "large":
      return "text-4xl";
  }
}
