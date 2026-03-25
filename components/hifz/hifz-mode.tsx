"use client";

import { useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Mic,
  Square,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  Cloud,
  Server,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { AiFeedback } from "./ai-feedback";
import { useVoiceRecorder } from "@/lib/hooks/use-voice-recorder";
import { useAudioPlayer } from "@/lib/hooks/use-audio-player";
import { evaluateRecitation, type EvalSource } from "@/lib/ai-client";
import {
  getAudioUrl,
  RECITERS,
  type Ayah,
  type EvaluationResult,
  type SurahMeta,
} from "@/lib/quran-data/types";
import { getSettings, getFontSizeClass } from "@/lib/settings-store";

interface HifzModeProps {
  meta: SurahMeta;
  ayahs: Ayah[];
  surahNumber: number;
}

type HifzLevel = "1" | "2" | "3" | "4";

export function HifzMode({ meta, ayahs, surahNumber }: HifzModeProps) {
  const t = useTranslations("hifz");
  const tAi = useTranslations("ai");

  const [level, setLevel] = useState<HifzLevel>("1");
  const [selectedRange, setSelectedRange] = useState({
    start: 1,
    end: Math.min(5, meta.ayahCount),
  });
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [evalSource, setEvalSource] = useState<EvalSource | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [showRangeSelector, setShowRangeSelector] = useState(false);
  const [showSelfCheck, setShowSelfCheck] = useState(false);

  const recorder = useVoiceRecorder();
  const audioPlayer = useAudioPlayer();
  const settings = getSettings();
  const reciter =
    RECITERS.find((r) => r.id === settings.reciterId) || RECITERS[0];
  const fontClass = getFontSizeClass(settings.fontSize);

  const rangeAyahs = ayahs.filter(
    (a) =>
      a.numberInSurah >= selectedRange.start &&
      a.numberInSurah <= selectedRange.end
  );

  const handleEvaluate = useCallback(async () => {
    if (!recorder.audioBlob) return;
    setIsEvaluating(true);
    setShowSelfCheck(false);

    const outcome = await evaluateRecitation(
      recorder.audioBlob,
      surahNumber,
      selectedRange.start,
      selectedRange.end
    );

    setIsEvaluating(false);

    if (outcome.result) {
      setEvaluation(outcome.result);
      setEvalSource(outcome.source);

      if (outcome.source === "cloud") {
        toast.info(tAi("usedCloud"));
      }
    } else {
      setEvaluation(null);
      setEvalSource("unavailable");
      toast.error(tAi("serverOffline"), {
        description: outcome.error || tAi("trySelfCheck"),
        duration: 6000,
      });
    }
  }, [recorder.audioBlob, surahNumber, selectedRange, tAi]);

  const handleRecord = async () => {
    if (recorder.isRecording) {
      recorder.stopRecording();
    } else {
      setEvaluation(null);
      setEvalSource(null);
      setShowSelfCheck(false);
      recorder.resetRecording();
      await recorder.startRecording();
    }
  };

  const renderAyahText = (ayah: Ayah) => {
    const words = ayah.text.split(" ");

    switch (level) {
      case "1":
        return ayah.text;
      case "2":
        return words
          .map((w) => {
            if (w.length <= 1) return w;
            return (
              w[0] +
              "\u200E" +
              "\u200C".repeat(w.length - 1).replace(/./g, "\u00B7")
            );
          })
          .join(" ");
      case "3":
        return "";
      case "4":
        return "";
    }
  };

  const playAyah = (num: number) => {
    const url = getAudioUrl(reciter.subfolder, surahNumber, num);
    audioPlayer.play(url);
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="font-quran text-2xl text-primary">{meta.name}</h1>
        <p className="text-sm text-muted-foreground">
          {meta.nameEn} — {t("title")}
        </p>
      </div>

      <Tabs value={level} onValueChange={(v) => setLevel(v as HifzLevel)}>
        <TabsList className="w-full">
          <TabsTrigger value="1" className="flex-1 text-xs">
            {t("level1")}
          </TabsTrigger>
          <TabsTrigger value="2" className="flex-1 text-xs">
            {t("level2")}
          </TabsTrigger>
          <TabsTrigger value="3" className="flex-1 text-xs">
            {t("level3")}
          </TabsTrigger>
          <TabsTrigger value="4" className="flex-1 text-xs">
            {t("level4")}
          </TabsTrigger>
        </TabsList>

        <div className="mt-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-between text-xs"
            onClick={() => setShowRangeSelector(!showRangeSelector)}
          >
            <span>
              {t("selectRange")}: {selectedRange.start}-{selectedRange.end}
            </span>
            {showRangeSelector ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>

          {showRangeSelector && (
            <Card className="mt-2">
              <CardContent className="flex flex-wrap gap-1 p-3">
                {Array.from({ length: meta.ayahCount }, (_, i) => i + 1).map(
                  (num) => (
                    <Button
                      key={num}
                      variant={
                        num >= selectedRange.start && num <= selectedRange.end
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      className="h-8 w-8 p-0 text-xs"
                      onClick={() => {
                        if (num < selectedRange.start) {
                          setSelectedRange({
                            start: num,
                            end: selectedRange.end,
                          });
                        } else if (num > selectedRange.end) {
                          setSelectedRange({
                            start: selectedRange.start,
                            end: num,
                          });
                        } else {
                          setSelectedRange({ start: num, end: num });
                        }
                      }}
                    >
                      {num}
                    </Button>
                  )
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {(["1", "2", "3", "4"] as const).map((l) => (
          <TabsContent key={l} value={l}>
            <ScrollArea className="h-[calc(100dvh-28rem)]">
              <div className="space-y-2 pb-4" dir="rtl">
                {rangeAyahs.map((ayah) => (
                  <div
                    key={ayah.numberInSurah}
                    className="flex items-start gap-2 rounded-lg p-3 hover:bg-muted/50"
                  >
                    <Badge
                      variant="outline"
                      className="mt-2 shrink-0 font-mono text-xs"
                    >
                      {ayah.numberInSurah}
                    </Badge>
                    <div className="flex-1">
                      {(l === "1" || l === "2") && (
                        <p
                          className={`ayah-text ${fontClass} leading-loose`}
                        >
                          {renderAyahText(ayah)}
                        </p>
                      )}
                      {l === "3" && (
                        <div className="flex h-12 items-center">
                          <div className="h-1 flex-1 rounded bg-muted" />
                        </div>
                      )}
                      {l === "4" && <div className="h-12" />}
                    </div>
                    {l === "1" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="mt-1 shrink-0"
                        onClick={() => playAyah(ayah.numberInSurah)}
                      >
                        {audioPlayer.isPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        ))}
      </Tabs>

      <Separator />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">
            {recorder.isRecording ? tAi("recording") : t("recordReading")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <Button
              variant={recorder.isRecording ? "destructive" : "default"}
              size="lg"
              className="gap-2 rounded-full px-6"
              onClick={handleRecord}
            >
              {recorder.isRecording ? (
                <>
                  <Square className="h-4 w-4" />
                  {t("stopRecording")}
                  <Badge
                    variant="secondary"
                    className="ms-1 animate-pulse-recording font-mono"
                  >
                    {recorder.duration}s
                  </Badge>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  {t("recordReading")}
                </>
              )}
            </Button>
          </div>

          {recorder.audioBlob && !recorder.isRecording && (
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2">
                {recorder.audioUrl && (
                  <audio
                    src={recorder.audioUrl}
                    controls
                    className="h-10 max-w-full"
                  />
                )}
              </div>
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="default"
                  size="sm"
                  className="gap-1.5"
                  onClick={handleEvaluate}
                  disabled={isEvaluating}
                >
                  {isEvaluating ? (
                    t("evaluating")
                  ) : (
                    <>
                      <Server className="h-3.5 w-3.5" />
                      {tAi("evaluate")}
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => setShowSelfCheck(!showSelfCheck)}
                >
                  {showSelfCheck ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  {tAi("selfCheck")}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    recorder.resetRecording();
                    setEvaluation(null);
                    setEvalSource(null);
                    setShowSelfCheck(false);
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {evalSource && evaluation && (
            <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              {evalSource === "local" ? (
                <Server className="h-3 w-3" />
              ) : (
                <Cloud className="h-3 w-3" />
              )}
              {evalSource === "local" ? tAi("viaLocal") : tAi("viaCloud")}
            </div>
          )}

          {evaluation && <AiFeedback result={evaluation} ayahs={rangeAyahs} />}

          {showSelfCheck && !evaluation && (
            <Card className="border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <BookOpen className="h-4 w-4" />
                  {tAi("selfCheck")}
                </CardTitle>
              </CardHeader>
              <CardContent dir="rtl">
                <div className="space-y-2">
                  {rangeAyahs.map((ayah) => (
                    <p
                      key={ayah.numberInSurah}
                      className="ayah-text text-xl leading-loose"
                    >
                      {ayah.text}
                      <span className="ayah-number">
                        {ayah.numberInSurah}
                      </span>
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
