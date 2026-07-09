import { pgTable, text, timestamp, integer } from "drizzle-orm/pg-core";

export const sshSessionsTable = pgTable("ssh_sessions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  deviceId: text("device_id").notNull(),
  deviceName: text("device_name").notNull(),
  deviceIp: text("device_ip").notNull(),
  userId: text("user_id").notNull(),
  userName: text("user_name"),
  status: text("status").notNull().default("active"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  endedAt: timestamp("ended_at"),
  port: integer("port").notNull().default(22),
});

export type SshSession = typeof sshSessionsTable.$inferSelect;
