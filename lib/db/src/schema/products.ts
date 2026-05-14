import { pgTable, serial, text, timestamp, boolean, numeric, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  sku: text("sku"),
  categoryId: integer("category_id"),
  supplierId: integer("supplier_id").notNull(),
  basePrice: numeric("base_price", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("USD"),
  moq: integer("moq").notNull().default(1),
  stockQty: integer("stock_qty").notNull().default(0),
  imageUrl: text("image_url"),
  priceTiers: jsonb("price_tiers").default([]),
  unit: text("unit"),
  weight: numeric("weight", { precision: 8, scale: 2 }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true, createdAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
