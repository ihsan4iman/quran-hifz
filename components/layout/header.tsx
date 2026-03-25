"use client";

import { useTranslations } from "next-intl";
import { BookOpenCheck } from "lucide-react";

export function Header() {
  const t = useTranslations("app");

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-md supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <BookOpenCheck className="h-6 w-6 text-primary" />
          <h1 className="text-lg font-bold text-primary">{t("name")}</h1>
        </div>
      </div>
    </header>
  );
}
