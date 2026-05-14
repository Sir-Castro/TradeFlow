import { Router } from "express";
import { db } from "@workspace/db";
import { shipmentsTable, ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

async function enrichShipment(s: typeof shipmentsTable.$inferSelect) {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, s.orderId)).limit(1);
  return {
    id: s.id,
    orderId: s.orderId,
    orderNumber: order?.orderNumber ?? null,
    trackingNumber: s.trackingNumber,
    carrier: s.carrier,
    status: s.status,
    origin: s.origin ?? null,
    destination: s.destination ?? null,
    estimatedDelivery: s.estimatedDelivery ?? null,
    deliveredAt: s.deliveredAt ?? null,
    events: (s.events as any[]) ?? [],
    createdAt: s.createdAt.toISOString(),
  };
}

router.get("/shipments", async (req, res) => {
  const { orderId } = req.query;
  let rows;
  if (orderId) {
    rows = await db.select().from(shipmentsTable).where(eq(shipmentsTable.orderId, parseInt(orderId as string))).orderBy(shipmentsTable.createdAt);
  } else {
    rows = await db.select().from(shipmentsTable).orderBy(shipmentsTable.createdAt);
  }
  const result = await Promise.all(rows.map(enrichShipment));
  return res.json(result);
});

router.post("/shipments", requireAuth, requireRole("admin", "logistics", "supplier"), async (req, res) => {
  const { orderId, trackingNumber, carrier, origin, destination, estimatedDelivery } = req.body;
  if (!orderId || !trackingNumber || !carrier) return res.status(400).json({ error: "Missing required fields" });
  const [s] = await db.insert(shipmentsTable).values({
    orderId,
    trackingNumber,
    carrier,
    status: "preparing",
    origin,
    destination,
    estimatedDelivery,
    events: [{ timestamp: new Date().toISOString(), location: origin || "Warehouse", status: "preparing", description: "Shipment created and being prepared" }],
  }).returning();
  return res.status(201).json(await enrichShipment(s));
});

router.get("/shipments/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [s] = await db.select().from(shipmentsTable).where(eq(shipmentsTable.id, id)).limit(1);
  if (!s) return res.status(404).json({ error: "Shipment not found" });
  return res.json(await enrichShipment(s));
});

router.patch("/shipments/:id", requireAuth, requireRole("admin", "logistics"), async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, estimatedDelivery, deliveredAt, events } = req.body;
  const updateData: Record<string, unknown> = {};
  if (status !== undefined) updateData.status = status;
  if (estimatedDelivery !== undefined) updateData.estimatedDelivery = estimatedDelivery;
  if (deliveredAt !== undefined) updateData.deliveredAt = deliveredAt;
  if (events !== undefined) updateData.events = events;
  const [s] = await db.update(shipmentsTable).set(updateData).where(eq(shipmentsTable.id, id)).returning();
  if (!s) return res.status(404).json({ error: "Shipment not found" });
  return res.json(await enrichShipment(s));
});

export default router;
