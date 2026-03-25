"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useRouter, usePathname } from "@/i18n/navigation";
import {
  Settings as SettingsIcon,
  Globe,
  Palette,
  Type,
  User,
  Bell,
  Server,
  Cloud,
  Check,
  X,
  Loader2,
  Key,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { getSettings, saveSettings, type AppSettings, type AiMode } from "@/lib/settings-store";
import { RECITERS } from "@/lib/quran-data/types";
import { checkAiServerHealth } from "@/lib/ai-client";
import { routing, type Locale } from "@/i18n/routing";

const AI_MODES: { value: AiMode; labelKey: string }[] = [
  { value: "auto", labelKey: "aiModeAuto" },
  { value: "local", labelKey: "aiModeLocal" },
  { value: "cloud", labelKey: "aiModeCloud" },
];

const LANGUAGE_LABELS: Record<string, string> = {
  ar: "العربية",
  en: "English",
  ru: "Русский",
  uz: "O'zbekcha",
};

export default function SettingsPage() {
  const t = useTranslations("settings");
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  const [settings, setSettings] = useState<AppSettings>(getSettings);
  const [aiStatus, setAiStatus] = useState<"checking" | "connected" | "disconnected">("checking");

  useEffect(() => {
    checkAiServerHealth().then((ok) =>
      setAiStatus(ok ? "connected" : "disconnected")
    );
  }, [settings.aiServerUrl]);

  const update = (patch: Partial<AppSettings>) => {
    const updated = saveSettings(patch);
    setSettings(updated);
  };

  const switchLocale = (locale: Locale) => {
    router.replace(pathname, { locale });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <SettingsIcon className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">{t("title")}</h1>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Globe className="h-4 w-4" />
            {t("language")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {routing.locales.map((loc) => (
              <Button
                key={loc}
                variant={loc === pathname ? "default" : "outline"}
                size="sm"
                onClick={() => switchLocale(loc)}
              >
                {LANGUAGE_LABELS[loc]}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="h-4 w-4" />
            {t("theme")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {(["light", "dark", "system"] as const).map((th) => (
              <Button
                key={th}
                variant={theme === th ? "default" : "outline"}
                size="sm"
                onClick={() => setTheme(th)}
              >
                {t(th)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Type className="h-4 w-4" />
            {t("fontSize")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            {(["small", "medium", "large"] as const).map((size) => (
              <Button
                key={size}
                variant={settings.fontSize === size ? "default" : "outline"}
                size="sm"
                onClick={() => update({ fontSize: size })}
              >
                {t(size)}
              </Button>
            ))}
          </div>
          <p className="ayah-text text-center" dir="rtl">
            <span
              className={
                settings.fontSize === "small"
                  ? "text-2xl"
                  : settings.fontSize === "medium"
                    ? "text-3xl"
                    : "text-4xl"
              }
            >
              بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
            </span>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" />
            {t("reciter")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2">
            {RECITERS.map((reciter) => (
              <Button
                key={reciter.id}
                variant={
                  settings.reciterId === reciter.id ? "default" : "outline"
                }
                className="h-auto justify-start py-2"
                onClick={() => update({ reciterId: reciter.id })}
              >
                <div className="text-start">
                  <p className="text-sm font-medium">{reciter.name}</p>
                  <p className="font-quran text-xs opacity-80">
                    {reciter.nameAr}
                  </p>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4" />
            {t("dailyGoal")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>{t("ayahsPerDay")}</Label>
            <Badge variant="secondary">{settings.dailyGoal}</Badge>
          </div>
          <Slider
            value={[settings.dailyGoal]}
            onValueChange={(v) => update({ dailyGoal: Array.isArray(v) ? v[0] : v })}
            min={1}
            max={30}
            step={1}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Server className="h-4 w-4" />
            {t("aiServer")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="mb-2 block text-xs text-muted-foreground">
              {t("aiMode")}
            </Label>
            <div className="flex flex-wrap gap-2">
              {AI_MODES.map((mode) => (
                <Button
                  key={mode.value}
                  variant={
                    settings.aiMode === mode.value ? "default" : "outline"
                  }
                  size="sm"
                  className="gap-1.5"
                  onClick={() => update({ aiMode: mode.value })}
                >
                  {mode.value === "local" && <Server className="h-3 w-3" />}
                  {mode.value === "cloud" && <Cloud className="h-3 w-3" />}
                  {t(mode.labelKey)}
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <Label className="mb-2 block text-xs text-muted-foreground">
              {t("serverUrl")}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                value={settings.aiServerUrl}
                onChange={(e) => update({ aiServerUrl: e.target.value })}
                placeholder="http://localhost:8000"
                className="flex-1"
              />
              <Badge
                variant={aiStatus === "connected" ? "default" : "secondary"}
                className="shrink-0 gap-1"
              >
                {aiStatus === "checking" && (
                  <Loader2 className="h-3 w-3 animate-spin" />
                )}
                {aiStatus === "connected" && <Check className="h-3 w-3" />}
                {aiStatus === "disconnected" && <X className="h-3 w-3" />}
                {aiStatus === "connected"
                  ? t("connected")
                  : t("disconnected")}
              </Badge>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={async () => {
                setAiStatus("checking");
                const ok = await checkAiServerHealth();
                setAiStatus(ok ? "connected" : "disconnected");
              }}
            >
              {t("testConnection")}
            </Button>
          </div>

          <Separator />

          <div>
            <Label className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Key className="h-3 w-3" />
              {t("openaiApiKey")}
            </Label>
            <Input
              type="password"
              value={settings.openaiApiKey}
              onChange={(e) => update({ openaiApiKey: e.target.value })}
              placeholder={t("openaiApiKeyPlaceholder")}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
