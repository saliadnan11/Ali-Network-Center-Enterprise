import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ipAddressesTable = pgTable("ip_addresses", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  address: text("address").notNull(),
  status: text("status").notNull().default("available"),
  subnetId: text("subnet_id").notNull(),
  hostname: text("hostname"),
  deviceId: text("device_id"),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertIpAddressSchema = createInsertSchema(ipAddressesTable).omit({ id: true, createdAt: true });
export type InsertIpAddress = z.infer<typeof insertIpAddressSchema>;
export type IpAddress = typeof ipAddressesTable.$inferSelect;
