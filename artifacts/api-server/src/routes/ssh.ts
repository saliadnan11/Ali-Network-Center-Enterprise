import { Router } from "express";
import { db } from "@workspace/db";
import { sshSessionsTable, devicesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/ssh/sessions", async (req, res) => {
  try {
    const results = await db.select().from(sshSessionsTable).orderBy(sql`${sshSessionsTable.startedAt} DESC`);
    res.json(results.map(s => ({
      ...s,
      startedAt: s.startedAt.toISOString(),
      endedAt: s.endedAt?.toISOString() ?? null,
    })));
  } catch (err) {
    req.log.error({ err }, "list ssh sessions error");
    res.status(500).json({ error: "Failed to list SSH sessions" });
  }
});

router.post("/ssh/sessions", async (req, res) => {
  try {
    const { deviceId, port } = req.body;
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, deviceId));
    if (!device) { res.status(404).json({ error: "Device not found" }); return; }

    const userId = req.isAuthenticated() ? req.user.id : "anonymous";
    const userName = req.isAuthenticated() ? `${req.user.firstName ?? ""} ${req.user.lastName ?? ""}`.trim() : "Anonymous";

    const [session] = await db.insert(sshSessionsTable).values({
      deviceId,
      deviceName: device.hostname,
      deviceIp: device.ipAddress,
      userId,
      userName,
      status: "active",
      port: port ?? 22,
    }).returning();

    res.status(201).json({
      ...session,
      startedAt: session.startedAt.toISOString(),
      endedAt: null,
    });
  } catch (err) {
    req.log.error({ err }, "create ssh session error");
    res.status(500).json({ error: "Failed to create SSH session" });
  }
});

router.delete("/ssh/sessions/:id", async (req, res) => {
  try {
    await db.update(sshSessionsTable).set({ status: "closed", endedAt: new Date() }).where(eq(sshSessionsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "delete ssh session error");
    res.status(500).json({ error: "Failed to terminate SSH session" });
  }
});

export default router;
