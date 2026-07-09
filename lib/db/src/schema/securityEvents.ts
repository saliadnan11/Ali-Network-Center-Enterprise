import { pgTable, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const securityEventsTable = pgTable("security_events", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  type: text("type").notNull(),
  source: text("source").notNull(),
  destination: text("destination"),
  severity: text("severity").notNull().default("info"),
  description: text("description"),
  blocked: boolean("blocked").notNull().default(false),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export type SecurityEvent = typeof securityEventsTable.$inferSelect;
