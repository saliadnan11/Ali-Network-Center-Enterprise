import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/alerts", async (req, res) => {
  try {
    const { severity, status } = req.query as Record<string, string | undefined>;
    let results = await db.select().from(alertsTable).orderBy(sql`${alertsTable.createdAt} DESC`);
    if (severity) results = results.filter(a => a.severity === severity);
    if (status) results = results.filter(a => a.status === status);
    res.json(results.map(a => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "list alerts error");
    res.status(500).json({ error: "Failed to list alerts" });
  }
});

router.post("/alerts", async (req, res) => {
  try {
    const [alert] = await db.insert(alertsTable).values({ ...req.body, status: "active" }).returning();
    res.status(201).json({ ...alert, createdAt: alert.createdAt.toISOString(), updatedAt: alert.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "create alert error");
    res.status(500).json({ error: "Failed to create alert" });
  }
});

router.get("/alerts/:id", async (req, res) => {
  try {
    const [alert] = await db.select().from(alertsTable).where(eq(alertsTable.id, req.params.id));
    if (!alert) { res.status(404).json({ error: "Alert not found" }); return; }
    res.json({ ...alert, createdAt: alert.createdAt.toISOString(), updatedAt: alert.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "get alert error");
    res.status(500).json({ error: "Failed to get alert" });
  }
});

router.patch("/alerts/:id", async (req, res) => {
  try {
    const update: Record<string, unknown> = { ...req.body, updatedAt: new Date() };
    if (req.body.status === "acknowledged" && req.isAuthenticated()) {
      update.acknowledgedBy = req.user.id;
    }
    if (req.body.status === "resolved" && req.isAuthenticated()) {
      update.resolvedBy = req.user.id;
    }
    const [alert] = await db.update(alertsTable).set(update).where(eq(alertsTable.id, req.params.id)).returning();
    if (!alert) { res.status(404).json({ error: "Alert not found" }); return; }
    res.json({ ...alert, createdAt: alert.createdAt.toISOString(), updatedAt: alert.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "update alert error");
    res.status(500).json({ error: "Failed to update alert" });
  }
});

router.delete("/alerts/:id", async (req, res) => {
  try {
    await db.delete(alertsTable).where(eq(alertsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "delete alert error");
    res.status(500).json({ error: "Failed to delete alert" });
  }
});

export default router;
