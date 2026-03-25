import { notFound } from "next/navigation";
import { SURAHS } from "@/lib/quran-data/surahs";
import { fetchSurah } from "@/lib/quran-data/api";
import { HifzMode } from "@/components/hifz/hifz-mode";

export default async function HifzPage({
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

  let surah;
  try {
    surah = await fetchSurah(surahNumber);
  } catch {
    surah = null;
  }

  if (!surah) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Failed to load surah data.</p>
      </div>
    );
  }

  return <HifzMode meta={meta} ayahs={surah.ayahs} surahNumber={surahNumber} />;
}
