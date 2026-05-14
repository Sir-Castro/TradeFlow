import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, companiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

function formatOrder(o: typeof ordersTable.$inferSelect, buyerName?: string | null, supplierName?: string | null) {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    buyerCompanyId: o.buyerCompanyId,
    buyerCompanyName: buyerName ?? null,
    supplierCompanyId: o.supplierCompanyId ?? null,
    supplierCompanyName: supplierName ?? null,
    status: o.status,
    totalAmount: parseFloat(o.totalAmount),
    currency: o.currency,
    paymentTerms: o.paymentTerms ?? null,
    paymentStatus: o.paymentStatus ?? null,
    shippingAddress: o.shippingAddress ?? null,
    notes: o.notes ?? null,
    items: (o.items as any[]) ?? [],
    createdAt: o.createdAt.toISOString(),
    deliveryDate: o.deliveryDate ?? null,
  };
}

async function enrichOrder(o: typeof ordersTable.$inferSelect) {
  let buyerName: string | null = null;
  let supplierName: string | null = null;
  const [buyer] = await db.select().from(companiesTable).where(eq(companiesTable.id, o.buyerCompanyId)).limit(1);
  buyerName = buyer?.name ?? null;
  if (o.supplierCompanyId) {
    const [supplier] = await db.select().from(companiesTable).where(eq(companiesTable.id, o.supplierCompanyId)).limit(1);
    supplierName = supplier?.name ?? null;
  }
  return formatOrder(o, buyerName, supplierName);
}

function generateOrderNumber() {
  return `ORD-${Date.now().toString().slice(-8)}`;
}

router.get("/orders", async (req, res) => {
  const rows = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  const result = await Promise.all(rows.map(enrichOrder));
  return res.json(result);
});

router.post("/orders", requireAuth, requireRole("admin", "retailer"), async (req, res) => {
  const { buyerCompanyId, supplierCompanyId, items, currency, paymentTerms, shippingAddress, notes, deliveryDate } = req.body;
  if (!buyerCompanyId || !items) return res.status(400).json({ error: "Missing required fields" });
  const totalAmount = items.reduce((sum: number, item: any) => sum + (item.totalPrice || 0), 0);
  const [o] = await db.insert(ordersTable).values({
    orderNumber: generateOrderNumber(),
    buyerCompanyId,
    supplierCompanyId,
    status: "pending",
    totalAmount: String(totalAmount),
    currency: currency || "USD",
    paymentTerms,
    paymentStatus: "unpaid",
    shippingAddress,
    notes,
    items: items || [],
    deliveryDate,
  }).returning();
  return res.status(201).json(await enrichOrder(o));
});

router.get("/orders/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [o] = await db.select().from(ordersTable).where(eq(ordersTable.id, id)).limit(1);
  if (!o) return res.status(404).json({ error: "Order not found" });
  return res.json(await enrichOrder(o));
});

router.patch("/orders/:id", requireAuth, requireRole("admin", "supplier", "retailer", "logistics"), async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, paymentStatus, notes, deliveryDate } = req.body;
  const updateData: Record<string, unknown> = {};
  if (status !== undefined) updateData.status = status;
  if (paymentStatus !== undefined) updateData.paymentStatus = paymentStatus;
  if (notes !== undefined) updateData.notes = notes;
  if (deliveryDate !== undefined) updateData.deliveryDate = deliveryDate;
  const [o] = await db.update(ordersTable).set(updateData).where(eq(ordersTable.id, id)).returning();
  if (!o) return res.status(404).json({ error: "Order not found" });
  return res.json(await enrichOrder(o));
});

export default router;
