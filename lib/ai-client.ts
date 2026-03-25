import { EvaluationResult } from "./quran-data/types";
import { getSettings, type AiMode } from "./settings-store";

export type EvalSource = "local" | "cloud" | "unavailable";

export interface EvalOutcome {
  result: EvaluationResult | null;
  source: EvalSource;
  error?: string;
}

async function evaluateLocal(
  audioBlob: Blob,
  surahNumber: number,
  ayahStart: number,
  ayahEnd: number,
  serverUrl: string
): Promise<EvaluationResult> {
  const formData = new FormData();
  formData.append("audio", audioBlob, "recording.webm");
  formData.append("surah_number", String(surahNumber));
  formData.append("ayah_start", String(ayahStart));
  formData.append("ayah_end", String(ayahEnd));

  const res = await fetch(`${serverUrl}/api/evaluate`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) throw new Error(`Local AI server error: ${res.status}`);

  const data = await res.json();
  return {
    accuracy: data.accuracy,
    words: data.words,
    audioDuration: data.audio_duration,
  };
}

async function evaluateCloud(
  audioBlob: Blob,
  surahNumber: number,
  ayahStart: number,
  ayahEnd: number,
  apiKey: string
): Promise<EvaluationResult> {
  const formData = new FormData();
  formData.append("audio", audioBlob, "recording.webm");
  formData.append("surah_number", String(surahNumber));
  formData.append("ayah_start", String(ayahStart));
  formData.append("ayah_end", String(ayahEnd));
  formData.append("api_key", apiKey);

  const res = await fetch("/api/evaluate-cloud", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Cloud API failed" }));
    throw new Error(err.error || `Cloud evaluation error: ${res.status}`);
  }

  const data = await res.json();
  return {
    accuracy: data.accuracy,
    words: data.words,
    audioDuration: data.audio_duration,
  };
}

export async function evaluateRecitation(
  audioBlob: Blob,
  surahNumber: number,
  ayahStart: number,
  ayahEnd: number
): Promise<EvalOutcome> {
  const settings = getSettings();
  const mode: AiMode = settings.aiMode;
  const hasApiKey = !!settings.openaiApiKey;

  if (mode === "local") {
    try {
      const result = await evaluateLocal(
        audioBlob, surahNumber, ayahStart, ayahEnd, settings.aiServerUrl
      );
      return { result, source: "local" };
    } catch (e) {
      return {
        result: null,
        source: "unavailable",
        error: e instanceof Error ? e.message : "Local server unavailable",
      };
    }
  }

  if (mode === "cloud") {
    if (!hasApiKey) {
      return {
        result: null,
        source: "unavailable",
        error: "OpenAI API key not configured. Add it in Settings.",
      };
    }
    try {
      const result = await evaluateCloud(
        audioBlob, surahNumber, ayahStart, ayahEnd, settings.openaiApiKey
      );
      return { result, source: "cloud" };
    } catch (e) {
      return {
        result: null,
        source: "unavailable",
        error: e instanceof Error ? e.message : "Cloud evaluation failed",
      };
    }
  }

  // auto mode: try local first, fallback to cloud
  try {
    const result = await evaluateLocal(
      audioBlob, surahNumber, ayahStart, ayahEnd, settings.aiServerUrl
    );
    return { result, source: "local" };
  } catch {
    // local failed, try cloud
  }

  if (hasApiKey) {
    try {
      const result = await evaluateCloud(
        audioBlob, surahNumber, ayahStart, ayahEnd, settings.openaiApiKey
      );
      return { result, source: "cloud" };
    } catch (e) {
      return {
        result: null,
        source: "unavailable",
        error: e instanceof Error ? e.message : "Both local and cloud failed",
      };
    }
  }

  return {
    result: null,
    source: "unavailable",
    error: "Local server offline. Set an OpenAI API key in Settings for cloud fallback.",
  };
}

export async function checkAiServerHealth(): Promise<boolean> {
  const settings = getSettings();
  try {
    const res = await fetch(`${settings.aiServerUrl}/health`, {
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
