"use client";

import { useState, useRef } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  SkipForward,
  PlusCircle,
} from "lucide-react";
import { type Ayah, type EvaluationResult, type WordEvaluation } from "@/lib/quran-data/types";
import { cn } from "@/lib/utils";

interface AiFeedbackProps {
  result: EvaluationResult;
  ayahs?: Ayah[];
}

interface AyahWordGroup {
  ayahNumber: number | null;
  words: { word: WordEvaluation; globalIndex: number }[];
}

function splitWordsByAyahs(
  words: WordEvaluation[],
  ayahs?: Ayah[]
): AyahWordGroup[] {
  if (!ayahs || ayahs.length === 0) {
    return [
      {
        ayahNumber: null,
        words: words.map((word, i) => ({ word, globalIndex: i })),
      },
    ];
  }

  const groups: AyahWordGroup[] = [];
  let cursor = 0;

  for (const ayah of ayahs) {
    const expectedWordCount = ayah.text.split(/\s+/).filter(Boolean).length;
    const group: AyahWordGroup = {
      ayahNumber: ayah.numberInSurah,
      words: [],
    };

    let expectedSeen = 0;
    while (cursor < words.length && expectedSeen < expectedWordCount) {
      const w = words[cursor];
      group.words.push({ word: w, globalIndex: cursor });
      if (w.status !== "extra") {
        expectedSeen++;
      }
      cursor++;
    }

    groups.push(group);
  }

  if (cursor < words.length) {
    const overflow: AyahWordGroup = {
      ayahNumber: null,
      words: [],
    };
    while (cursor < words.length) {
      overflow.words.push({ word: words[cursor], globalIndex: cursor });
      cursor++;
    }
    groups.push(overflow);
  }

  return groups;
}

export function AiFeedback({ result, ayahs }: AiFeedbackProps) {
  const t = useTranslations("ai");
  const [showDetails, setShowDetails] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number | null>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  const accuracyPercent = Math.round(result.accuracy * 100);
  const correctCount = result.words.filter((w) => w.status === "correct").length;
  const wrongCount = result.words.filter((w) => w.status === "wrong").length;
  const missingCount = result.words.filter((w) => w.status === "missing").length;
  const extraCount = result.words.filter((w) => w.status === "extra").length;

  const errors = result.words
    .map((w, i) => ({ word: w, index: i }))
    .filter((e) => e.word.status !== "correct");

  const ayahWordGroups = splitWordsByAyahs(result.words, ayahs);

  const getMessage = () => {
    if (accuracyPercent >= 90) return t("excellent");
    if (accuracyPercent >= 70) return t("good");
    return t("needsWork");
  };

  const getColor = () => {
    if (accuracyPercent >= 90) return "text-green-600 dark:text-green-400";
    if (accuracyPercent >= 70) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const handleWordClick = (index: number, word: WordEvaluation) => {
    if (word.status === "correct") return;
    setShowDetails(true);
    setHighlightedIdx(index);
    requestAnimationFrame(() => {
      const el = document.getElementById(`error-detail-${index}`);
      el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-center">
        <p className={cn("text-3xl font-bold", getColor())}>
          {accuracyPercent}%
        </p>
        <p className="text-sm text-muted-foreground">{getMessage()}</p>
        <Progress value={accuracyPercent} className="mt-2 h-2" />
      </div>

      <div className="flex justify-center gap-3">
        <StatBadge
          icon={<CheckCircle2 className="h-3 w-3" />}
          count={correctCount}
          label={t("correct")}
          className="text-green-600"
        />
        <StatBadge
          icon={<XCircle className="h-3 w-3" />}
          count={wrongCount}
          label={t("wrong")}
          className="text-red-600"
        />
        <StatBadge
          icon={<AlertTriangle className="h-3 w-3" />}
          count={missingCount}
          label={t("missing")}
          className="text-yellow-600"
        />
        <StatBadge
          icon={<Plus className="h-3 w-3" />}
          count={extraCount}
          label={t("extra")}
          className="text-purple-600"
        />
      </div>

      <Card>
        <CardContent className="p-3" dir="rtl">
          <div className="space-y-2">
            {ayahWordGroups.map((group, gi) => (
              <div
                key={gi}
                className="flex flex-wrap gap-1 font-quran text-xl leading-loose"
              >
                {group.words.map(({ word, globalIndex }) => (
                  <span
                    key={globalIndex}
                    className={cn(
                      "rounded px-1 transition-colors",
                      word.status === "correct" && "word-correct",
                      word.status === "wrong" && "word-wrong",
                      word.status === "missing" && "word-missing",
                      word.status === "extra" && "word-extra",
                      word.status !== "correct" && "cursor-pointer hover:opacity-80",
                      highlightedIdx === globalIndex && "ring-2 ring-primary ring-offset-1"
                    )}
                    onClick={() => handleWordClick(globalIndex, word)}
                  >
                    {word.expected || word.got}
                  </span>
                ))}
                {group.ayahNumber != null && (
                  <span className="ayah-number text-sm opacity-50">
                    {group.ayahNumber}
                  </span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {errors.length > 0 && (
        <div ref={detailsRef}>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-between text-xs"
            onClick={() => {
              setShowDetails(!showDetails);
              if (showDetails) setHighlightedIdx(null);
            }}
          >
            <span className="flex items-center gap-1.5">
              <XCircle className="h-3.5 w-3.5 text-red-500" />
              {t("errorDetails")} ({errors.length})
            </span>
            {showDetails ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>

          {showDetails && (
            <div className="mt-2 space-y-2">
              {errors.map(({ word, index }) => (
                <ErrorDetailItem
                  key={index}
                  word={word}
                  index={index}
                  totalWords={result.words.length}
                  isHighlighted={highlightedIdx === index}
                  onClickWord={() => setHighlightedIdx(index)}
                  t={t}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ErrorDetailItem({
  word,
  index,
  isHighlighted,
  onClickWord,
  t,
}: {
  word: WordEvaluation;
  index: number;
  totalWords: number;
  isHighlighted: boolean;
  onClickWord: () => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div
      id={`error-detail-${index}`}
      className={cn(
        "error-detail-item rounded-lg border p-3 transition-colors",
        word.status === "wrong" && "error-detail-wrong",
        word.status === "missing" && "error-detail-missing",
        word.status === "extra" && "error-detail-extra",
        isHighlighted && "ring-2 ring-primary"
      )}
      onClick={onClickWord}
    >
      {word.status === "wrong" && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span className="text-xs font-medium text-red-500">
              {t("wrong")}
            </span>
          </div>
          <div className="flex items-center justify-center gap-3" dir="rtl">
            <span className="rounded bg-red-500/10 px-2 py-1 font-quran text-lg text-red-500 line-through">
              {word.got}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 rotate-180 text-muted-foreground" />
            <span className="rounded bg-green-500/10 px-2 py-1 font-quran text-lg text-green-500">
              {word.expected}
            </span>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {word.similarity != null && word.similarity >= 0.6
              ? t("wrongClose")
              : t("wrongFar")}
          </p>
        </div>
      )}

      {word.status === "missing" && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <SkipForward className="h-4 w-4 shrink-0 text-yellow-500" />
            <span className="text-xs font-medium text-yellow-500">
              {t("missing")}
            </span>
          </div>
          <div className="text-center" dir="rtl">
            <span className="rounded bg-yellow-500/10 px-3 py-1 font-quran text-lg text-yellow-500">
              {word.expected}
            </span>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {t("missingExplanation", { expected: word.expected })}
          </p>
        </div>
      )}

      {word.status === "extra" && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4 shrink-0 text-purple-500" />
            <span className="text-xs font-medium text-purple-500">
              {t("extra")}
            </span>
          </div>
          <div className="text-center" dir="rtl">
            <span className="rounded bg-purple-500/10 px-3 py-1 font-quran text-lg text-purple-500 line-through">
              {word.got}
            </span>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {t("extraExplanation", { got: word.got })}
          </p>
        </div>
      )}
    </div>
  );
}

function StatBadge({
  icon,
  count,
  label,
  className,
}: {
  icon: React.ReactNode;
  count: number;
  label: string;
  className: string;
}) {
  return (
    <Badge variant="outline" className={cn("gap-1 text-xs", className)}>
      {icon}
      {count} {label}
    </Badge>
  );
}
