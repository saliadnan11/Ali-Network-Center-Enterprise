import { Router } from "express";
import { db } from "@workspace/db";
import { ticketsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/tickets", async (req, res) => {
  try {
    const { status, priority } = req.query as Record<string, string | undefined>;
    let results = await db.select().from(ticketsTable).orderBy(sql`${ticketsTable.createdAt} DESC`);
    if (status) results = results.filter(t => t.status === status);
    if (priority) results = results.filter(t => t.priority === priority);
    res.json(results.map(t => ({
      ...t,
      slaDeadline: t.slaDeadline?.toISOString() ?? null,
      resolvedAt: t.resolvedAt?.toISOString() ?? null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "list tickets error");
    res.status(500).json({ error: "Failed to list tickets" });
  }
});

router.post("/tickets", async (req, res) => {
  try {
    const userId = req.isAuthenticated() ? req.user.id : "system";
    const userName = req.isAuthenticated() ? `${req.user.firstName ?? ""} ${req.user.lastName ?? ""}`.trim() : "System";
    const slaHours = req.body.priority === "critical" ? 4 : req.body.priority === "high" ? 8 : req.body.priority === "medium" ? 24 : 72;
    const slaDeadline = new Date(Date.now() + slaHours * 3600 * 1000);
    const [ticket] = await db.insert(ticketsTable).values({
      ...req.body,
      createdBy: userId,
      createdByName: userName,
      slaDeadline,
    }).returning();
    res.status(201).json({
      ...ticket,
      slaDeadline: ticket.slaDeadline?.toISOString() ?? null,
      resolvedAt: null,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "create ticket error");
    res.status(500).json({ error: "Failed to create ticket" });
  }
});

router.get("/tickets/:id", async (req, res) => {
  try {
    const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, req.params.id));
    if (!ticket) { res.status(404).json({ error: "Ticket not found" }); return; }
    res.json({
      ...ticket,
      slaDeadline: ticket.slaDeadline?.toISOString() ?? null,
      resolvedAt: ticket.resolvedAt?.toISOString() ?? null,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "get ticket error");
    res.status(500).json({ error: "Failed to get ticket" });
  }
});

router.patch("/tickets/:id", async (req, res) => {
  try {
    const update: Record<string, unknown> = { ...req.body, updatedAt: new Date() };
    if (req.body.status === "resolved") update.resolvedAt = new Date();
    const [ticket] = await db.update(ticketsTable).set(update).where(eq(ticketsTable.id, req.params.id)).returning();
    if (!ticket) { res.status(404).json({ error: "Ticket not found" }); return; }
    res.json({
      ...ticket,
      slaDeadline: ticket.slaDeadline?.toISOString() ?? null,
      resolvedAt: ticket.resolvedAt?.toISOString() ?? null,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "update ticket error");
    res.status(500).json({ error: "Failed to update ticket" });
  }
});

router.delete("/tickets/:id", async (req, res) => {
  try {
    await db.delete(ticketsTable).where(eq(ticketsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "delete ticket error");
    res.status(500).json({ error: "Failed to delete ticket" });
  }
});

export default router;
