import { pgTable, text, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const devicesTable = pgTable("devices", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  hostname: text("hostname").notNull(),
  ipAddress: text("ip_address").notNull(),
  macAddress: text("mac_address"),
  vendor: text("vendor").notNull().default("other"),
  model: text("model"),
  serialNumber: text("serial_number"),
  os: text("os").notNull().default(""),
  firmwareVersion: text("firmware_version"),
  location: text("location"),
  rack: text("rack"),
  status: text("status").notNull().default("unknown"),
  notes: text("notes"),
  cpuUsage: real("cpu_usage"),
  ramUsage: real("ram_usage"),
  uptime: text("uptime"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDeviceSchema = createInsertSchema(devicesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devicesTable.$inferSelect;
