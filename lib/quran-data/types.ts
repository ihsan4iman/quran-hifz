export interface SurahMeta {
  number: number;
  name: string;
  nameEn: string;
  nameTranslation: string;
  ayahCount: number;
  revelationType: "meccan" | "medinan";
  juz: number[];
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
  hizbQuarter: number;
}

export interface SurahFull {
  number: number;
  name: string;
  nameEn: string;
  ayahs: Ayah[];
}

export interface WordEvaluation {
  expected: string;
  got: string | null;
  status: "correct" | "wrong" | "missing" | "extra";
  similarity?: number;
}

export interface EvaluationResult {
  accuracy: number;
  words: WordEvaluation[];
  audioDuration: number;
}

export interface Reciter {
  id: string;
  name: string;
  nameAr: string;
  subfolder: string;
}

export const RECITERS: Reciter[] = [
  {
    id: "mishary",
    name: "Mishary Rashid Alafasy",
    nameAr: "مشاري راشد العفاسي",
    subfolder: "Alafasy_128kbps",
  },
  {
    id: "husary",
    name: "Mahmoud Khalil Al-Husary",
    nameAr: "محمود خليل الحصري",
    subfolder: "Husary_128kbps",
  },
  {
    id: "minshawi",
    name: "Mohamed Siddiq Al-Minshawi",
    nameAr: "محمد صديق المنشاوي",
    subfolder: "Minshawy_Murattal_128kbps",
  },
  {
    id: "abdulbasit",
    name: "Abdul Basit Abdul Samad",
    nameAr: "عبد الباسط عبد الصمد",
    subfolder: "Abdul_Basit_Murattal_192kbps",
  },
  {
    id: "sudais",
    name: "Abdurrahman As-Sudais",
    nameAr: "عبد الرحمن السديس",
    subfolder: "Abdurrahmaan_As-Sudais_192kbps",
  },
];

export function getAudioUrl(
  reciterSubfolder: string,
  surahNumber: number,
  ayahNumber: number
): string {
  const surahStr = String(surahNumber).padStart(3, "0");
  const ayahStr = String(ayahNumber).padStart(3, "0");
  return `https://everyayah.com/data/${reciterSubfolder}/${surahStr}${ayahStr}.mp3`;
}
