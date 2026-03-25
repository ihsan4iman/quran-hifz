import { notFound } from "next/navigation";
import { SURAHS } from "@/lib/quran-data/surahs";
import { fetchSurah, fetchTranslation, TRANSLATION_EDITIONS } from "@/lib/quran-data/api";
import { SurahReader } from "@/components/quran/surah-reader";
import { getLocale } from "next-intl/server";

export default async function SurahPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const surahNumber = parseInt(id);

  if (isNaN(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    notFound();
  }

  const meta = SURAHS[surahNumber - 1];
  const locale = await getLocale();

  let surah: Awaited<ReturnType<typeof fetchSurah>> | null = null;
  let translation: string[] = [];
  try {
    const edition =
      TRANSLATION_EDITIONS[locale] || TRANSLATION_EDITIONS["en"];
    [surah, translation] = await Promise.all([
      fetchSurah(surahNumber),
      fetchTranslation(surahNumber, edition),
    ]);
  } catch {
    surah = null;
    translation = [];
  }

  if (!surah) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Failed to load surah data. Please try again.</p>
      </div>
    );
  }

  return (
    <SurahReader
      meta={meta}
      ayahs={surah.ayahs}
      translations={translation}
      surahNumber={surahNumber}
    />
  );
}
