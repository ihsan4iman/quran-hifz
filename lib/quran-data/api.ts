import { Ayah, SurahFull } from "./types";

const QURAN_API_BASE = "https://api.alquran.cloud/v1";

let cachedSurahs: Map<number, SurahFull> = new Map();

export async function fetchSurah(surahNumber: number): Promise<SurahFull> {
  if (cachedSurahs.has(surahNumber)) {
    return cachedSurahs.get(surahNumber)!;
  }

  const res = await fetch(
    `${QURAN_API_BASE}/surah/${surahNumber}/quran-uthmani`,
    { next: { revalidate: 86400 * 30 } }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch surah ${surahNumber}`);
  }

  const data = await res.json();
  const surahData = data.data;

  const surah: SurahFull = {
    number: surahData.number,
    name: surahData.name,
    nameEn: surahData.englishName,
    ayahs: surahData.ayahs.map(
      (a: {
        number: number;
        numberInSurah: number;
        text: string;
        juz: number;
        page: number;
        hizbQuarter: number;
      }): Ayah => ({
        number: a.number,
        numberInSurah: a.numberInSurah,
        text: a.text,
        juz: a.juz,
        page: a.page,
        hizbQuarter: a.hizbQuarter,
      })
    ),
  };

  cachedSurahs.set(surahNumber, surah);
  return surah;
}

export async function fetchTranslation(
  surahNumber: number,
  edition: string
): Promise<string[]> {
  const res = await fetch(
    `${QURAN_API_BASE}/surah/${surahNumber}/${edition}`,
    { next: { revalidate: 86400 * 30 } }
  );

  if (!res.ok) return [];

  const data = await res.json();
  return data.data.ayahs.map((a: { text: string }) => a.text);
}

export const TRANSLATION_EDITIONS: Record<string, string> = {
  en: "en.sahih",
  ru: "ru.kuliev",
  uz: "uz.sodik",
};
