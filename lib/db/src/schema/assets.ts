import { pgTable, text, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const assetsTable = pgTable("assets", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  category: text("category").notNull().default("other"),
  vendor: text("vendor").notNull(),
  model: text("model").notNull(),
  serialNumber: text("serial_number").notNull(),
  status: text("status").notNull().default("active"),
  location: text("location"),
  rack: text("rack"),
  purchaseDate: text("purchase_date"),
  warrantyExpiry: text("warranty_expiry"),
  cost: real("cost"),
  supplier: text("supplier"),
  invoiceNumber: text("invoice_number"),
  endOfLife: text("end_of_life"),
  endOfSupport: text("end_of_support"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAssetSchema = createInsertSchema(assetsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAsset = z.infer<typeof insertAssetSchema>;
export type Asset = typeof assetsTable.$inferSelect;
