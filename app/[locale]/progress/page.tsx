"use client";

import { useTranslations } from "next-intl";
import { BarChart3, BookOpen, CheckCircle2, Clock, Flame } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SURAHS, TOTAL_AYAHS, TOTAL_PAGES } from "@/lib/quran-data/surahs";

export default function ProgressPage() {
  const t = useTranslations("progress");

  const memorized = 0;
  const inProgressCount = 0;
  const percentComplete = (memorized / TOTAL_AYAHS) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">{t("title")}</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-green-600" />}
          value={String(memorized)}
          label={t("memorized")}
        />
        <StatCard
          icon={<BookOpen className="h-5 w-5 text-blue-600" />}
          value={String(inProgressCount)}
          label={t("inProgress")}
        />
        <StatCard
          icon={<Flame className="h-5 w-5 text-orange-500" />}
          value="0"
          label={t("reviewDue")}
        />
        <StatCard
          icon={<Clock className="h-5 w-5 text-purple-600" />}
          value="0"
          label={`${t("hours")}`}
        />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{t("quranMap")}</CardTitle>
            <span className="text-sm text-muted-foreground">
              {percentComplete.toFixed(1)}%
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={percentComplete} className="mb-3 h-3" />
          <div className="flex flex-wrap gap-[3px]">
            {Array.from({ length: TOTAL_PAGES }, (_, i) => (
              <div
                key={i}
                className="h-2 w-2 rounded-[1px] bg-muted transition-colors hover:bg-primary/50"
                title={`${t("pages")} ${i + 1}`}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {TOTAL_PAGES} {t("pages")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("stats")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {SURAHS.slice(0, 10).map((surah) => (
            <div key={surah.number}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-6 text-end text-xs text-muted-foreground">
                    {surah.number}
                  </span>
                  <span className="font-medium">{surah.nameEn}</span>
                  <span className="font-quran text-primary">{surah.name}</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  0/{surah.ayahCount}
                </Badge>
              </div>
              <Progress value={0} className="h-1.5" />
              {surah.number < 10 && <Separator className="mt-3" />}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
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
