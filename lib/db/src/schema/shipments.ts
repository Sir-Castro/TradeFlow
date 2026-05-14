import { pgTable, serial, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const shipmentsTable = pgTable("shipments", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  trackingNumber: text("tracking_number").notNull(),
  carrier: text("carrier").notNull(),
  status: text("status").notNull().default("preparing"),
  origin: text("origin"),
  destination: text("destination"),
  estimatedDelivery: text("estimated_delivery"),
  deliveredAt: text("delivered_at"),
  events: jsonb("events").notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertShipmentSchema = createInsertSchema(shipmentsTable).omit({ id: true, createdAt: true });
export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipmentsTable.$inferSelect;
