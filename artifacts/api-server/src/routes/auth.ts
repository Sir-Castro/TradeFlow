import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, companiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "salt_b2b").digest("hex");
}

function makeToken(userId: number): string {
  return Buffer.from(`${userId}:${Date.now()}`).toString("base64");
}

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

router.post("/auth/register", async (req, res) => {
  const { email, password, firstName, lastName, role, companyName } = req.body;
  if (!email || !password || !firstName || !lastName || !role) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    return res.status(400).json({ error: "Email already in use" });
  }

  let companyId: number | null = null;
  let resolvedCompanyName: string | null = null;
  if (companyName) {
    const [company] = await db.insert(companiesTable).values({
      name: companyName,
      type: role === "supplier" ? "supplier" : role === "logistics" ? "logistics" : "retailer",
    }).returning();
    companyId = company.id;
    resolvedCompanyName = company.name;
  }

  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash: hashPassword(password),
    firstName,
    lastName,
    role,
    companyId,
    isVerified: false,
  }).returning();

  return res.status(201).json({
    user: formatUser(user, resolvedCompanyName),
    token: makeToken(user.id),
  });
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  let companyName: string | null = null;
  if (user.companyId) {
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, user.companyId)).limit(1);
    companyName = company?.name ?? null;
  }

  return res.json({ user: formatUser(user, companyName), token: makeToken(user.id) });
});

router.post("/auth/logout", async (_req, res) => {
  return res.json({ success: true, message: "Logged out" });
});

router.get("/auth/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Unauthorized" });

  const token = authHeader.replace("Bearer ", "");
  let userId: number;
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    userId = parseInt(decoded.split(":")[0]);
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) return res.status(404).json({ error: "User not found" });

  let companyName: string | null = null;
  if (user.companyId) {
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, user.companyId)).limit(1);
    companyName = company?.name ?? null;
  }

  return res.json(formatUser(user, companyName));
});

export default router;
