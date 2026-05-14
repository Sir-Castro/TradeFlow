import { Router } from "express";
import { db } from "@workspace/db";
import { rfqsTable, companiesTable, quotesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

function generateRfqNumber() {
  return `RFQ-${Date.now().toString().slice(-8)}`;
}

async function enrichRfq(r: typeof rfqsTable.$inferSelect) {
  const [buyer] = await db.select().from(companiesTable).where(eq(companiesTable.id, r.buyerCompanyId)).limit(1);
  const [{ count: quotesCount }] = await db.select({ count: count() }).from(quotesTable).where(eq(quotesTable.rfqId, r.id));
  return {
    id: r.id,
    rfqNumber: r.rfqNumber,
    buyerCompanyId: r.buyerCompanyId,
    buyerCompanyName: buyer?.name ?? null,
    status: r.status,
    title: r.title,
    description: r.description ?? null,
    requiredByDate: r.requiredByDate ?? null,
    currency: r.currency,
    items: (r.items as any[]) ?? [],
    quotesCount: Number(quotesCount),
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/rfqs", async (_req, res) => {
  const rows = await db.select().from(rfqsTable).orderBy(rfqsTable.createdAt);
  const result = await Promise.all(rows.map(enrichRfq));
  return res.json(result);
});

router.post("/rfqs", requireAuth, requireRole("admin", "retailer"), async (req, res) => {
  const { buyerCompanyId, title, description, currency, requiredByDate, items } = req.body;
  if (!buyerCompanyId || !title || !items) return res.status(400).json({ error: "Missing required fields" });
  const [r] = await db.insert(rfqsTable).values({
    rfqNumber: generateRfqNumber(),
    buyerCompanyId,
    status: "open",
    title,
    description,
    currency: currency || "USD",
    requiredByDate,
    items: items || [],
  }).returning();
  return res.status(201).json(await enrichRfq(r));
});

router.get("/rfqs/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [r] = await db.select().from(rfqsTable).where(eq(rfqsTable.id, id)).limit(1);
  if (!r) return res.status(404).json({ error: "RFQ not found" });
  return res.json(await enrichRfq(r));
});

router.patch("/rfqs/:id", requireAuth, requireRole("admin", "supplier", "retailer"), async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, description } = req.body;
  const updateData: Record<string, unknown> = {};
  if (status !== undefined) updateData.status = status;
  if (description !== undefined) updateData.description = description;
  const [r] = await db.update(rfqsTable).set(updateData).where(eq(rfqsTable.id, id)).returning();
  if (!r) return res.status(404).json({ error: "RFQ not found" });
  return res.json(await enrichRfq(r));
});

export default router;
