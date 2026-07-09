import { Router } from "express";
import { db } from "@workspace/db";
import { auditLogsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/audit-logs", async (req, res) => {
  try {
    const { action, userId, limit } = req.query as Record<string, string | undefined>;
    const lim = parseInt(limit ?? "50", 10);
    let results = await db.select().from(auditLogsTable).orderBy(sql`${auditLogsTable.createdAt} DESC`).limit(lim);
    if (action) results = results.filter(l => l.action.toLowerCase().includes(action.toLowerCase()));
    if (userId) results = results.filter(l => l.userId === userId);
    res.json(results.map(l => ({ ...l, createdAt: l.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "list audit logs error");
    res.status(500).json({ error: "Failed to list audit logs" });
  }
});

export default router;
