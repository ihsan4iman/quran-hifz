"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, AlertTriangle, Plus } from "lucide-react";
import { type EvaluationResult } from "@/lib/quran-data/types";
import { cn } from "@/lib/utils";

interface AiFeedbackProps {
  result: EvaluationResult;
}

export function AiFeedback({ result }: AiFeedbackProps) {
  const t = useTranslations("ai");

  const accuracyPercent = Math.round(result.accuracy * 100);
  const correctCount = result.words.filter((w) => w.status === "correct").length;
  const wrongCount = result.words.filter((w) => w.status === "wrong").length;
  const missingCount = result.words.filter((w) => w.status === "missing").length;
  const extraCount = result.words.filter((w) => w.status === "extra").length;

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
          <div className="flex flex-wrap gap-1 font-quran text-xl leading-loose">
            {result.words.map((word, i) => (
              <span
                key={i}
                className={cn(
                  "rounded px-1 transition-colors",
                  word.status === "correct" && "word-correct",
                  word.status === "wrong" && "word-wrong",
                  word.status === "missing" && "word-missing",
                  word.status === "extra" && "word-extra"
                )}
                title={
                  word.status === "wrong"
                    ? `${word.expected} → ${word.got}`
                    : undefined
                }
              >
                {word.expected || word.got}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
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
