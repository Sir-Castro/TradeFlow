import { Router } from "express";
import { db } from "@workspace/db";
import { invoicesTable, ordersTable, companiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function generateInvoiceNumber() {
  return `INV-${Date.now().toString().slice(-8)}`;
}

async function enrichInvoice(inv: typeof invoicesTable.$inferSelect) {
  let orderNumber: string | null = null;
  let issuedByName: string | null = null;
  let billedToName: string | null = null;
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, inv.orderId)).limit(1);
  orderNumber = order?.orderNumber ?? null;
  const [issuedBy] = await db.select().from(companiesTable).where(eq(companiesTable.id, inv.issuedByCompanyId)).limit(1);
  issuedByName = issuedBy?.name ?? null;
  if (inv.billedToCompanyId) {
    const [billedTo] = await db.select().from(companiesTable).where(eq(companiesTable.id, inv.billedToCompanyId)).limit(1);
    billedToName = billedTo?.name ?? null;
  }
  return {
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    orderId: inv.orderId,
    orderNumber,
    issuedByCompanyId: inv.issuedByCompanyId,
    issuedByCompanyName: issuedByName,
    billedToCompanyId: inv.billedToCompanyId ?? null,
    billedToCompanyName: billedToName,
    amount: parseFloat(inv.amount),
    taxAmount: inv.taxAmount ? parseFloat(inv.taxAmount) : null,
    totalAmount: parseFloat(inv.totalAmount),
    currency: inv.currency,
    status: inv.status,
    paymentTerms: inv.paymentTerms ?? null,
    dueDate: inv.dueDate.toISOString(),
    paidAt: inv.paidAt ? inv.paidAt.toISOString() : null,
    notes: inv.notes ?? null,
    createdAt: inv.createdAt.toISOString(),
  };
}

router.get("/invoices", async (_req, res) => {
  const rows = await db.select().from(invoicesTable).orderBy(invoicesTable.createdAt);
  const result = await Promise.all(rows.map(enrichInvoice));
  return res.json(result);
});

router.post("/invoices", async (req, res) => {
  const { orderId, issuedByCompanyId, billedToCompanyId, amount, taxAmount, currency, paymentTerms, dueDate, notes } = req.body;
  if (!orderId || !issuedByCompanyId || amount === undefined || !dueDate) return res.status(400).json({ error: "Missing required fields" });
  const total = parseFloat(amount) + (taxAmount ? parseFloat(taxAmount) : 0);
  const [inv] = await db.insert(invoicesTable).values({
    invoiceNumber: generateInvoiceNumber(),
    orderId,
    issuedByCompanyId,
    billedToCompanyId,
    amount: String(amount),
    taxAmount: taxAmount ? String(taxAmount) : null,
    totalAmount: String(total),
    currency: currency || "USD",
    status: "draft",
    paymentTerms,
    dueDate: new Date(dueDate),
    notes,
  }).returning();
  return res.status(201).json(await enrichInvoice(inv));
});

router.get("/invoices/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [inv] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id)).limit(1);
  if (!inv) return res.status(404).json({ error: "Invoice not found" });
  return res.json(await enrichInvoice(inv));
});

router.patch("/invoices/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { status, paidAt, notes } = req.body;
  const updateData: Record<string, unknown> = {};
  if (status !== undefined) updateData.status = status;
  if (paidAt !== undefined) updateData.paidAt = new Date(paidAt);
  if (notes !== undefined) updateData.notes = notes;
  const [inv] = await db.update(invoicesTable).set(updateData).where(eq(invoicesTable.id, id)).returning();
  if (!inv) return res.status(404).json({ error: "Invoice not found" });
  return res.json(await enrichInvoice(inv));
});

export default router;
