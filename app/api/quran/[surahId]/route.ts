import { NextResponse } from "next/server";
import { fetchSurah, fetchTranslation, TRANSLATION_EDITIONS } from "@/lib/quran-data/api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ surahId: string }> }
) {
  const { surahId } = await params;
  const surahNumber = parseInt(surahId);

  if (isNaN(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    return NextResponse.json({ error: "Invalid surah number" }, { status: 400 });
  }

  const url = new URL(request.url);
  const lang = url.searchParams.get("lang") || "en";
  const edition = TRANSLATION_EDITIONS[lang] || TRANSLATION_EDITIONS["en"];

  try {
    const [surah, translation] = await Promise.all([
      fetchSurah(surahNumber),
      fetchTranslation(surahNumber, edition),
    ]);

    return NextResponse.json({ surah, translation });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch surah data" },
      { status: 500 }
    );
  }
}
