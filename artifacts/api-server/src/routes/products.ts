import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable, companiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

function formatProduct(p: typeof productsTable.$inferSelect, categoryName?: string | null, supplierName?: string | null) {
  return {
    id: p.id,
    name: p.name,
    description: p.description ?? null,
    sku: p.sku ?? null,
    categoryId: p.categoryId ?? null,
    categoryName: categoryName ?? null,
    supplierId: p.supplierId,
    supplierName: supplierName ?? null,
    basePrice: parseFloat(p.basePrice),
    currency: p.currency,
    moq: p.moq,
    stockQty: p.stockQty,
    imageUrl: p.imageUrl ?? null,
    priceTiers: (p.priceTiers as any[]) ?? [],
    unit: p.unit ?? null,
    weight: p.weight ? parseFloat(p.weight) : null,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
  };
}

async function enrichProduct(p: typeof productsTable.$inferSelect) {
  let categoryName: string | null = null;
  let supplierName: string | null = null;
  if (p.categoryId) {
    const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, p.categoryId)).limit(1);
    categoryName = cat?.name ?? null;
  }
  const [supplier] = await db.select().from(companiesTable).where(eq(companiesTable.id, p.supplierId)).limit(1);
  supplierName = supplier?.name ?? null;
  return formatProduct(p, categoryName, supplierName);
}

router.get("/products", async (req, res) => {
  const rows = await db.select().from(productsTable).where(eq(productsTable.isActive, true)).orderBy(productsTable.createdAt);
  const result = await Promise.all(rows.map(enrichProduct));
  return res.json(result);
});

router.post("/products", requireAuth, requireRole("admin", "supplier"), async (req, res) => {
  const { name, description, sku, categoryId, supplierId, basePrice, currency, moq, stockQty, imageUrl, priceTiers, unit, weight } = req.body;
  if (!name || !supplierId || basePrice === undefined || !moq) return res.status(400).json({ error: "Missing required fields" });
  const [p] = await db.insert(productsTable).values({ name, description, sku, categoryId, supplierId, basePrice: String(basePrice), currency: currency || "USD", moq, stockQty: stockQty || 0, imageUrl, priceTiers: priceTiers || [], unit, weight: weight ? String(weight) : null }).returning();
  return res.status(201).json(await enrichProduct(p));
});

router.get("/products/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [p] = await db.select().from(productsTable).where(eq(productsTable.id, id)).limit(1);
  if (!p) return res.status(404).json({ error: "Product not found" });
  return res.json(await enrichProduct(p));
});

router.patch("/products/:id", requireAuth, requireRole("admin", "supplier"), async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, description, basePrice, moq, stockQty, imageUrl, priceTiers, isActive } = req.body;
  const updateData: Record<string, unknown> = {};
  if (name !== undefined) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (basePrice !== undefined) updateData.basePrice = String(basePrice);
  if (moq !== undefined) updateData.moq = moq;
  if (stockQty !== undefined) updateData.stockQty = stockQty;
  if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
  if (priceTiers !== undefined) updateData.priceTiers = priceTiers;
  if (isActive !== undefined) updateData.isActive = isActive;
  const [p] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
  if (!p) return res.status(404).json({ error: "Product not found" });
  return res.json(await enrichProduct(p));
});

router.delete("/products/:id", requireAuth, requireRole("admin", "supplier"), async (req, res) => {
  const id = parseInt(req.params.id);
  await db.update(productsTable).set({ isActive: false }).where(eq(productsTable.id, id));
  return res.json({ success: true, message: "Product deleted" });
});

export default router;
