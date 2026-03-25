"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SURAHS } from "@/lib/quran-data/surahs";

export default function SurahsPage() {
  const t = useTranslations("surah");
  const [search, setSearch] = useState("");

  const filtered = SURAHS.filter(
    (s) =>
      s.name.includes(search) ||
      s.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      s.nameTranslation.toLowerCase().includes(search.toLowerCase()) ||
      String(s.number) === search
  );

  const juzGroups = Array.from({ length: 30 }, (_, i) => ({
    juz: i + 1,
    surahs: SURAHS.filter((s) => s.juz.includes(i + 1)),
  }));

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="ps-10"
        />
      </div>

      <Tabs defaultValue="surahs">
        <TabsList className="w-full">
          <TabsTrigger value="surahs" className="flex-1">
            {t("allSurahs")}
          </TabsTrigger>
          <TabsTrigger value="juz" className="flex-1">
            {t("juz")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="surahs">
          <ScrollArea className="h-[calc(100dvh-14rem)]">
            <div className="grid gap-2 pb-4">
              {filtered.map((surah) => (
                <SurahCard key={surah.number} surah={surah} t={t} />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="juz">
          <ScrollArea className="h-[calc(100dvh-14rem)]">
            <div className="space-y-4 pb-4">
              {juzGroups.map((group) => (
                <div key={group.juz}>
                  <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                    {t("juz")} {group.juz}
                  </h3>
                  <div className="grid gap-2">
                    {group.surahs.map((surah) => (
                      <SurahCard key={surah.number} surah={surah} t={t} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SurahCard({
  surah,
  t,
}: {
  surah: (typeof SURAHS)[0];
  t: ReturnType<typeof useTranslations<"surah">>;
}) {
  return (
    <Link href={`/surah/${surah.number}`}>
      <Card className="transition-colors hover:bg-muted/50">
        <CardContent className="flex items-center gap-3 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
            {surah.number}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-semibold">{surah.nameEn}</span>
                <p className="text-xs text-muted-foreground">
                  {surah.nameTranslation}
                </p>
              </div>
              <div className="text-end">
                <span className="font-quran text-lg text-primary">
                  {surah.name}
                </span>
                <div className="flex items-center justify-end gap-1">
                  <Badge variant="secondary" className="text-[10px]">
                    {surah.ayahCount} {t("ayahs")}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {surah.revelationType === "meccan"
                      ? t("meccan")
                      : t("medinan")}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
