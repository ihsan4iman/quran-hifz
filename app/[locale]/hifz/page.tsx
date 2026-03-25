import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SURAHS } from "@/lib/quran-data/surahs";

export default function HifzListPage() {
  const t = useTranslations("surah");

  const shortSurahs = SURAHS.filter((s) => s.ayahCount <= 30).reverse();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GraduationCap className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">Hifz</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Start with shorter surahs for easier memorization
      </p>
      <div className="grid gap-2">
        {shortSurahs.map((surah) => (
          <Link key={surah.number} href={`/hifz/${surah.number}`}>
            <Card className="transition-colors hover:bg-muted/50">
              <CardContent className="flex items-center gap-3 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                  {surah.number}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{surah.nameEn}</span>
                    <span className="font-quran text-lg text-primary">
                      {surah.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant="secondary" className="text-[10px]">
                      {surah.ayahCount} {t("ayahs")}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
