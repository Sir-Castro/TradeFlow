import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, companiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function formatUser(user: typeof usersTable.$inferSelect, companyName?: string | null) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    companyId: user.companyId ?? null,
    companyName: companyName ?? null,
    avatarUrl: user.avatarUrl ?? null,
    isVerified: user.isVerified,
    createdAt: user.createdAt.toISOString(),
  };
}

router.get("/users", async (req, res) => {
  const rows = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  const result = await Promise.all(rows.map(async (u) => {
    let companyName: string | null = null;
    if (u.companyId) {
      const [c] = await db.select().from(companiesTable).where(eq(companiesTable.id, u.companyId)).limit(1);
      companyName = c?.name ?? null;
    }
    return formatUser(u, companyName);
  }));
  return res.json(result);
});

router.get("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) return res.status(404).json({ error: "User not found" });
  let companyName: string | null = null;
  if (user.companyId) {
    const [c] = await db.select().from(companiesTable).where(eq(companiesTable.id, user.companyId)).limit(1);
    companyName = c?.name ?? null;
  }
  return res.json(formatUser(user, companyName));
});

router.patch("/users/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { firstName, lastName, avatarUrl } = req.body;
  const [user] = await db.update(usersTable).set({ firstName, lastName, avatarUrl }).where(eq(usersTable.id, id)).returning();
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json(formatUser(user, null));
});

export default router;
