import { Router } from "express";
import { db } from "@workspace/db";
import { messagesTable, usersTable } from "@workspace/db";
import { eq, or } from "drizzle-orm";

const router = Router();

async function enrichMessage(m: typeof messagesTable.$inferSelect) {
  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId)).limit(1);
  return {
    id: m.id,
    senderId: m.senderId,
    senderName: sender ? `${sender.firstName} ${sender.lastName}` : null,
    senderAvatarUrl: sender?.avatarUrl ?? null,
    recipientId: m.recipientId ?? null,
    orderId: m.orderId ?? null,
    rfqId: m.rfqId ?? null,
    content: m.content,
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  };
}

router.get("/messages", async (req, res) => {
  const rows = await db.select().from(messagesTable).orderBy(messagesTable.createdAt);
  const result = await Promise.all(rows.map(enrichMessage));
  return res.json(result);
});

router.post("/messages", async (req, res) => {
  const { senderId, recipientId, orderId, rfqId, content } = req.body;
  if (!senderId || !content) return res.status(400).json({ error: "Missing required fields" });
  const [m] = await db.insert(messagesTable).values({ senderId, recipientId, orderId, rfqId, content, isRead: false }).returning();
  return res.status(201).json(await enrichMessage(m));
});

export default router;
