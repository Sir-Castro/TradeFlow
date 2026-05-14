import { Router } from "express";
import { db } from "@workspace/db";
import { quotesTable, companiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

async function enrichQuote(q: typeof quotesTable.$inferSelect) {
  const [supplier] = await db.select().from(companiesTable).where(eq(companiesTable.id, q.supplierCompanyId)).limit(1);
  return {
    id: q.id,
    rfqId: q.rfqId,
    supplierCompanyId: q.supplierCompanyId,
    supplierCompanyName: supplier?.name ?? null,
    status: q.status,
    totalAmount: parseFloat(q.totalAmount),
    currency: q.currency,
    paymentTerms: q.paymentTerms ?? null,
    deliveryDays: q.deliveryDays ?? null,
    notes: q.notes ?? null,
    validUntil: q.validUntil.toISOString(),
    items: (q.items as any[]) ?? [],
    createdAt: q.createdAt.toISOString(),
  };
}

router.get("/quotes", async (req, res) => {
  const { rfqId } = req.query;
  let rows;
  if (rfqId) {
    rows = await db.select().from(quotesTable).where(eq(quotesTable.rfqId, parseInt(rfqId as string))).orderBy(quotesTable.createdAt);
  } else {
    rows = await db.select().from(quotesTable).orderBy(quotesTable.createdAt);
  }
  const result = await Promise.all(rows.map(enrichQuote));
  return res.json(result);
});

router.post("/quotes", requireAuth, requireRole("admin", "supplier"), async (req, res) => {
  const { rfqId, supplierCompanyId, items, currency, paymentTerms, deliveryDays, notes, validUntil } = req.body;
  if (!rfqId || !supplierCompanyId || !items || !validUntil) return res.status(400).json({ error: "Missing required fields" });
  const totalAmount = items.reduce((sum: number, item: any) => sum + (item.totalPrice || 0), 0);
  const [q] = await db.insert(quotesTable).values({
    rfqId,
    supplierCompanyId,
    status: "pending",
    totalAmount: String(totalAmount),
    currency: currency || "USD",
    paymentTerms,
    deliveryDays,
    notes,
    validUntil: new Date(validUntil),
    items: items || [],
  }).returning();
  return res.status(201).json(await enrichQuote(q));
});

router.get("/quotes/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [q] = await db.select().from(quotesTable).where(eq(quotesTable.id, id)).limit(1);
  if (!q) return res.status(404).json({ error: "Quote not found" });
  return res.json(await enrichQuote(q));
});

router.patch("/quotes/:id", requireAuth, requireRole("admin", "supplier", "retailer"), async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, notes } = req.body;
  const updateData: Record<string, unknown> = {};
  if (status !== undefined) updateData.status = status;
  if (notes !== undefined) updateData.notes = notes;
  const [q] = await db.update(quotesTable).set(updateData).where(eq(quotesTable.id, id)).returning();
  if (!q) return res.status(404).json({ error: "Quote not found" });
  return res.json(await enrichQuote(q));
});

export default router;
