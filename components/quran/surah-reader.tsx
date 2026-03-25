"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Repeat,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAudioPlayer } from "@/lib/hooks/use-audio-player";
import { getAudioUrl, RECITERS, type Ayah } from "@/lib/quran-data/types";
import { type SurahMeta } from "@/lib/quran-data/types";
import { getSettings, getFontSizeClass } from "@/lib/settings-store";

interface SurahReaderProps {
  meta: SurahMeta;
  ayahs: Ayah[];
  translations: string[];
  surahNumber: number;
}

export function SurahReader({
  meta,
  ayahs,
  translations,
  surahNumber,
}: SurahReaderProps) {
  const t = useTranslations("surah");
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [isLooping, setIsLooping] = useState(false);
  const { isPlaying, play, pause, stop } = useAudioPlayer();

  const settings = getSettings();
  const reciter = RECITERS.find((r) => r.id === settings.reciterId) || RECITERS[0];
  const fontClass = getFontSizeClass(settings.fontSize);

  const playAyah = (ayahNum: number) => {
    setCurrentAyah(ayahNum);
    const url = getAudioUrl(reciter.subfolder, surahNumber, ayahNum);
    play(url);
  };

  const playNext = () => {
    if (currentAyah === null) return;
    if (isLooping) {
      playAyah(currentAyah);
      return;
    }
    const next = currentAyah + 1;
    if (next <= meta.ayahCount) {
      playAyah(next);
    } else {
      stop();
      setCurrentAyah(null);
    }
  };

  const playPrev = () => {
    if (currentAyah === null) return;
    const prev = currentAyah - 1;
    if (prev >= 1) {
      playAyah(prev);
    }
  };

  const hasBismillah = surahNumber !== 1 && surahNumber !== 9;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {surahNumber > 1 && (
            <Link href={`/surah/${surahNumber - 1}`}>
              <Button variant="ghost" size="icon">
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
              </Button>
            </Link>
          )}
        </div>
        <div className="text-center">
          <h1 className="font-quran text-2xl text-primary">{meta.name}</h1>
          <p className="text-sm text-muted-foreground">
            {meta.nameEn} — {meta.nameTranslation}
          </p>
          <div className="mt-1 flex items-center justify-center gap-2">
            <Badge variant="secondary">
              {meta.ayahCount} {t("ayahs")}
            </Badge>
            <Badge variant="outline">
              {meta.revelationType === "meccan" ? t("meccan") : t("medinan")}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {surahNumber < 114 && (
            <Link href={`/surah/${surahNumber + 1}`}>
              <Button variant="ghost" size="icon">
                <ChevronRight className="h-5 w-5 rtl:rotate-180" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        <Link href={`/hifz/${surahNumber}`}>
          <Button variant="outline" size="sm" className="gap-2">
            <GraduationCap className="h-4 w-4" />
            Hifz
          </Button>
        </Link>
      </div>

      <Card className="sticky top-16 z-30 shadow-sm">
        <CardContent className="flex items-center justify-center gap-2 p-2">
          <Button variant="ghost" size="icon" onClick={playPrev}>
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button
            variant="default"
            size="icon"
            className="h-10 w-10 rounded-full"
            onClick={() => {
              if (isPlaying) {
                pause();
              } else {
                playAyah(currentAyah || 1);
              }
            }}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="ms-0.5 h-5 w-5" />
            )}
          </Button>
          <Button variant="ghost" size="icon" onClick={playNext}>
            <SkipForward className="h-4 w-4" />
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <Button
            variant={isLooping ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setIsLooping(!isLooping)}
          >
            <Repeat className="h-4 w-4" />
          </Button>
          {currentAyah && (
            <Badge variant="outline" className="font-mono text-xs">
              {currentAyah}/{meta.ayahCount}
            </Badge>
          )}
        </CardContent>
      </Card>

      <ScrollArea className="h-[calc(100dvh-20rem)]">
        <div className="space-y-1 pb-8" dir="rtl">
          {hasBismillah && (
            <div className="py-4 text-center">
              <p className="ayah-text text-2xl text-primary">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
              </p>
              <Separator className="mt-4" />
            </div>
          )}

          {ayahs.map((ayah, idx) => (
            <div
              key={ayah.numberInSurah}
              id={`ayah-${ayah.numberInSurah}`}
              className={`rounded-lg p-3 transition-colors ${
                currentAyah === ayah.numberInSurah
                  ? "bg-primary/10"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => playAyah(ayah.numberInSurah)}
              role="button"
              tabIndex={0}
            >
              <p className={`ayah-text ${fontClass} cursor-pointer leading-loose`}>
                {ayah.text}
                <span className="ayah-number">{ayah.numberInSurah}</span>
              </p>
              {translations[idx] && (
                <p
                  className="mt-2 text-sm leading-relaxed text-muted-foreground"
                  dir="ltr"
                >
                  {translations[idx]}
                </p>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
