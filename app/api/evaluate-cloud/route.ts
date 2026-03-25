import { NextResponse } from "next/server";

function normalizeArabic(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ـ/g, "")
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a.length < b.length) return levenshtein(b, a);
  if (b.length === 0) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const curr = [i + 1];
    for (let j = 0; j < b.length; j++) {
      curr.push(
        Math.min(
          prev[j + 1] + 1,
          curr[j] + 1,
          prev[j] + (a[i] !== b[j] ? 1 : 0)
        )
      );
    }
    prev = curr;
  }
  return prev[b.length];
}

function wordSimilarity(w1: string, w2: string): number {
  const n1 = normalizeArabic(w1);
  const n2 = normalizeArabic(w2);
  if (n1 === n2) return 1.0;
  const maxLen = Math.max(n1.length, n2.length);
  if (maxLen === 0) return 1.0;
  return 1.0 - levenshtein(n1, n2) / maxLen;
}

interface WordResult {
  expected: string | null;
  got: string | null;
  status: "correct" | "wrong" | "missing" | "extra";
  similarity?: number;
}

function alignWords(expected: string[], got: string[]): WordResult[] {
  const MATCH = 2, MISMATCH = -1, GAP = -2, THRESH = 0.6;
  const n = expected.length, m = got.length;
  const score: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  const trace: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) { score[i][0] = i * GAP; trace[i][0] = 1; }
  for (let j = 1; j <= m; j++) { score[0][j] = j * GAP; trace[0][j] = 2; }

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sim = wordSimilarity(expected[i - 1], got[j - 1]);
      const s = sim >= THRESH ? (sim >= 0.9 ? MATCH : MATCH * sim) : MISMATCH;
      const diag = score[i - 1][j - 1] + s;
      const up = score[i - 1][j] + GAP;
      const left = score[i][j - 1] + GAP;
      const best = Math.max(diag, up, left);
      score[i][j] = best;
      trace[i][j] = best === diag ? 0 : best === up ? 1 : 2;
    }
  }

  const alignment: WordResult[] = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && trace[i][j] === 0) {
      const sim = wordSimilarity(expected[i - 1], got[j - 1]);
      alignment.push({
        expected: expected[i - 1],
        got: got[j - 1],
        status: sim >= 0.8 ? "correct" : "wrong",
        similarity: Math.round(sim * 1000) / 1000,
      });
      i--; j--;
    } else if (i > 0 && (j === 0 || trace[i][j] === 1)) {
      alignment.push({ expected: expected[i - 1], got: null, status: "missing" });
      i--;
    } else {
      alignment.push({ expected: null, got: got[j - 1], status: "extra" });
      j--;
    }
  }
  alignment.reverse();
  return alignment;
}

async function fetchExpectedText(surahNumber: number, ayahStart: number, ayahEnd: number): Promise<string> {
  const res = await fetch(
    `https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`,
    { next: { revalidate: 86400 * 30 } }
  );
  if (!res.ok) throw new Error("Failed to fetch Quran text");
  const data = await res.json();
  const ayahs = data.data.ayahs as { text: string; numberInSurah: number }[];
  return ayahs
    .filter((a) => a.numberInSurah >= ayahStart && a.numberInSurah <= ayahEnd)
    .map((a) => a.text)
    .join(" ");
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio") as Blob;
    const surahNumber = Number(formData.get("surah_number"));
    const ayahStart = Number(formData.get("ayah_start"));
    const ayahEnd = Number(formData.get("ayah_end"));
    const apiKey = formData.get("api_key") as string;

    if (!audio || !surahNumber || !apiKey) {
      return NextResponse.json(
        { error: "Missing required fields (audio, surah_number, api_key)" },
        { status: 400 }
      );
    }

    const whisperForm = new FormData();
    whisperForm.append("file", audio, "recording.webm");
    whisperForm.append("model", "whisper-1");
    whisperForm.append("language", "ar");
    whisperForm.append("response_format", "verbose_json");

    const whisperRes = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: whisperForm,
      }
    );

    if (!whisperRes.ok) {
      const err = await whisperRes.text();
      return NextResponse.json(
        { error: `OpenAI API error: ${whisperRes.status}`, detail: err },
        { status: 502 }
      );
    }

    const whisperData = await whisperRes.json();
    const transcribedText: string = whisperData.text || "";

    const expectedText = await fetchExpectedText(surahNumber, ayahStart, ayahEnd);

    const expectedWords = expectedText.split(/\s+/).filter(Boolean);
    const gotWords = transcribedText.split(/\s+/).filter(Boolean);
    const words = alignWords(expectedWords, gotWords);
    const correct = words.filter((w) => w.status === "correct").length;
    const accuracy = expectedWords.length > 0 ? correct / expectedWords.length : 0;

    return NextResponse.json({
      accuracy: Math.round(accuracy * 10000) / 10000,
      words,
      audio_duration: whisperData.duration || 0,
      transcribed_text: transcribedText,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Cloud evaluation failed", detail: message },
      { status: 500 }
    );
  }
}
