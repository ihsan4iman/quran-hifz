import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  BookOpenCheck,
  GraduationCap,
  TrendingUp,
  Flame,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SURAHS, TOTAL_AYAHS } from "@/lib/quran-data/surahs";

export default function HomePage() {
  const t = useTranslations("home");
  const tNav = useTranslations("nav");

  const memorizedCount = 0;
  const progressPercent = (memorizedCount / TOTAL_AYAHS) * 100;

  const recommendedSurahs = SURAHS.filter((s) =>
    [1, 36, 67, 78, 112, 113, 114].includes(s.number)
  );

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground">
        <div className="absolute -end-8 -top-8 opacity-10">
          <BookOpenCheck className="h-40 w-40" />
        </div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold">{t("welcomeTitle")}</h2>
          <p className="mt-1 text-primary-foreground/80">{t("welcomeDesc")}</p>
          <div className="mt-4 flex items-center gap-4">
            <Link href="/surahs">
              <Button
                variant="secondary"
                size="lg"
                className="gap-2 font-semibold"
              >
                <BookOpenCheck className="h-5 w-5" />
                {t("startMemorizing")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatsCard
          icon={<TrendingUp className="h-5 w-5 text-primary" />}
          value={String(memorizedCount)}
          label={t("ayahsMemorized")}
        />
        <StatsCard
          icon={<BookOpenCheck className="h-5 w-5 text-primary" />}
          value={String(TOTAL_AYAHS)}
          label={t("totalAyahs")}
        />
        <StatsCard
          icon={<Flame className="h-5 w-5 text-orange-500" />}
          value="0"
          label={t("streak")}
        />
        <StatsCard
          icon={<GraduationCap className="h-5 w-5 text-primary" />}
          value={`${progressPercent.toFixed(1)}%`}
          label={t("dailyGoal")}
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{t("dailyGoal")}</CardTitle>
            <span className="text-sm text-muted-foreground">0 / 5</span>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={0} className="h-3" />
        </CardContent>
      </Card>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">{tNav("surahs")}</h3>
          <Link
            href="/surahs"
            className="flex items-center gap-1 text-sm text-primary hover:underline"
          >
            {t("startMemorizing")}
            <ChevronRight className="h-4 w-4 rtl:hidden" />
            <ChevronLeft className="h-4 w-4 ltr:hidden" />
          </Link>
        </div>
        <div className="grid gap-2">
          {recommendedSurahs.map((surah) => (
            <Link key={surah.number} href={`/surah/${surah.number}`}>
              <Card className="transition-colors hover:bg-muted/50">
                <CardContent className="flex items-center gap-4 p-3">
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
                    <p className="text-xs text-muted-foreground">
                      {surah.nameTranslation} • {surah.ayahCount} ayahs
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatsCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-1 p-3 text-center">
        {icon}
        <span className="text-xl font-bold">{value}</span>
        <span className="text-[11px] leading-tight text-muted-foreground">
          {label}
        </span>
      </CardContent>
    </Card>
  );
}
