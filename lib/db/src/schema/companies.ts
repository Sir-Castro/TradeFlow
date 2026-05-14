import { pgTable, serial, text, timestamp, boolean, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const companiesTable = pgTable("companies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  country: text("country"),
  website: text("website"),
  logoUrl: text("logo_url"),
  description: text("description"),
  isVerified: boolean("is_verified").notNull().default(false),
  trustScore: numeric("trust_score", { precision: 3, scale: 1 }),
  taxId: text("tax_id"),
  creditLimit: numeric("credit_limit", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCompanySchema = createInsertSchema(companiesTable).omit({ id: true, createdAt: true });
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companiesTable.$inferSelect;
