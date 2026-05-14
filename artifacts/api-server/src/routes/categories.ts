import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable, productsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

router.get("/categories", async (_req, res) => {
  const rows = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
  const result = await Promise.all(rows.map(async (cat) => {
    const [{ count: productCount }] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.categoryId, cat.id));
    return {
      id: cat.id,
      name: cat.name,
      description: cat.description ?? null,
      iconName: cat.iconName ?? null,
      productCount: Number(productCount),
    };
  }));
  return res.json(result);
});

router.post("/categories", async (req, res) => {
  const { name, description, iconName } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  const [cat] = await db.insert(categoriesTable).values({ name, description, iconName }).returning();
  return res.status(201).json({ id: cat.id, name: cat.name, description: cat.description ?? null, iconName: cat.iconName ?? null, productCount: 0 });
});

export default router;
