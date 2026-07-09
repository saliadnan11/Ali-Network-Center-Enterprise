import { pgTable, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const subnetsTable = pgTable("subnets", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  cidr: text("cidr").notNull(),
  name: text("name").notNull(),
  vlan: integer("vlan"),
  description: text("description"),
  gateway: text("gateway"),
  usedCount: integer("used_count").notNull().default(0),
  totalCount: integer("total_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSubnetSchema = createInsertSchema(subnetsTable).omit({ id: true, createdAt: true });
export type InsertSubnet = z.infer<typeof insertSubnetSchema>;
export type Subnet = typeof subnetsTable.$inferSelect;
