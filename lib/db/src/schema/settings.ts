import { pgTable, text, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const settingsTable = pgTable("settings", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  theme: text("theme").notNull().default("dark"),
  notificationsEnabled: boolean("notifications_enabled").notNull().default(true),
  emailAlerts: boolean("email_alerts").notNull().default(true),
  slackEnabled: boolean("slack_enabled").notNull().default(false),
  telegramEnabled: boolean("telegram_enabled").notNull().default(false),
  slackWebhook: text("slack_webhook"),
  telegramToken: text("telegram_token"),
  sessionTimeout: integer("session_timeout").notNull().default(30),
  maxLoginAttempts: integer("max_login_attempts").notNull().default(5),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Settings = typeof settingsTable.$inferSelect;
