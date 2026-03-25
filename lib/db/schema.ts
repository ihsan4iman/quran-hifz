import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").unique(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date()
  ),
});

export const memorizationProgress = sqliteTable("memorization_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").references(() => users.id),
  surahNumber: integer("surah_number").notNull(),
  ayahNumber: integer("ayah_number").notNull(),
  status: text("status", {
    enum: ["not_started", "in_progress", "memorized"],
  })
    .notNull()
    .default("not_started"),
  lastReviewedAt: integer("last_reviewed_at", { mode: "timestamp" }),
  nextReviewAt: integer("next_review_at", { mode: "timestamp" }),
  reviewCount: integer("review_count").default(0),
  accuracy: real("accuracy").default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(
    () => new Date()
  ),
});

export const dailyActivity = sqliteTable("daily_activity", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").references(() => users.id),
  date: text("date").notNull(),
  ayahsReviewed: integer("ayahs_reviewed").default(0),
  ayahsMemorized: integer("ayahs_memorized").default(0),
  timeSpentMinutes: integer("time_spent_minutes").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date()
  ),
});

export const userSettings = sqliteTable("user_settings", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id),
  locale: text("locale").default("ar"),
  theme: text("theme", { enum: ["light", "dark", "system"] }).default(
    "system"
  ),
  fontSize: text("font_size", { enum: ["small", "medium", "large"] }).default(
    "medium"
  ),
  reciterId: text("reciter_id").default("mishary"),
  dailyGoal: integer("daily_goal").default(5),
  translationLang: text("translation_lang").default("en"),
  aiServerUrl: text("ai_server_url").default("http://localhost:8000"),
  notificationsEnabled: integer("notifications_enabled", {
    mode: "boolean",
  }).default(true),
});
