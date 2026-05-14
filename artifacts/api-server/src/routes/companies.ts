import { Router } from "express";
import { db } from "@workspace/db";
import { companiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

function formatCompany(c: typeof companiesTable.$inferSelect) {
  return {
    id: c.id,
    name: c.name,
    type: c.type,
    email: c.email ?? null,
    phone: c.phone ?? null,
    address: c.address ?? null,
    country: c.country ?? null,
    website: c.website ?? null,
    logoUrl: c.logoUrl ?? null,
    description: c.description ?? null,
    isVerified: c.isVerified,
    trustScore: c.trustScore ? parseFloat(c.trustScore) : null,
    taxId: c.taxId ?? null,
    creditLimit: c.creditLimit ? parseFloat(c.creditLimit) : null,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/companies", async (req, res) => {
  const rows = await db.select().from(companiesTable).orderBy(companiesTable.createdAt);
  return res.json(rows.map(formatCompany));
});

router.post("/companies", async (req, res) => {
  const { name, type, email, phone, address, country, website, logoUrl, description, taxId } = req.body;
  if (!name || !type) return res.status(400).json({ error: "Missing required fields" });
  const [company] = await db.insert(companiesTable).values({ name, type, email, phone, address, country, website, logoUrl, description, taxId }).returning();
  return res.status(201).json(formatCompany(company));
});

router.get("/companies/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, id)).limit(1);
  if (!company) return res.status(404).json({ error: "Company not found" });
  return res.json(formatCompany(company));
});

router.patch("/companies/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, email, phone, address, country, website, logoUrl, description, taxId, creditLimit } = req.body;
  const [company] = await db.update(companiesTable).set({ name, email, phone, address, country, website, logoUrl, description, taxId, creditLimit }).where(eq(companiesTable.id, id)).returning();
  if (!company) return res.status(404).json({ error: "Company not found" });
  return res.json(formatCompany(company));
});

router.post("/companies/:id/verify", async (req, res) => {
  const id = parseInt(req.params.id);
  const [company] = await db.update(companiesTable).set({ isVerified: true, trustScore: "4.5" }).where(eq(companiesTable.id, id)).returning();
  if (!company) return res.status(404).json({ error: "Company not found" });
  return res.json(formatCompany(company));
});

export default router;
