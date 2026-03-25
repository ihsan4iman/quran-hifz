import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["ar", "en", "ru", "uz"],
  defaultLocale: "ar",
});

export type Locale = (typeof routing.locales)[number];
