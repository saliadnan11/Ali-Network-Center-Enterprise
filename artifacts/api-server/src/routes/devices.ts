import { Router } from "express";
import { db } from "@workspace/db";
import { devicesTable } from "@workspace/db";
import { eq, ilike, sql } from "drizzle-orm";

const router = Router();

router.get("/devices", async (req, res) => {
  try {
    const { status, vendor, search } = req.query as Record<string, string | undefined>;
    let query = db.select().from(devicesTable);
    const conditions: ReturnType<typeof eq>[] = [];

    if (status) conditions.push(eq(devicesTable.status, status));
    if (vendor) conditions.push(eq(devicesTable.vendor, vendor));

    let results = await query;
    if (search) {
      results = results.filter(d =>
        d.hostname.toLowerCase().includes(search.toLowerCase()) ||
        d.ipAddress.includes(search)
      );
    }
    if (status) results = results.filter(d => d.status === status);
    if (vendor) results = results.filter(d => d.vendor === vendor);

    res.json(results.map(d => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "list devices error");
    res.status(500).json({ error: "Failed to list devices" });
  }
});

router.post("/devices", async (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  try {
    const [device] = await db.insert(devicesTable).values({
      ...req.body,
      cpuUsage: Math.random() * 80 + 5,
      ramUsage: Math.random() * 70 + 10,
      uptime: "0d 0h",
    }).returning();
    res.status(201).json({ ...device, createdAt: device.createdAt.toISOString(), updatedAt: device.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "create device error");
    res.status(500).json({ error: "Failed to create device" });
  }
});

router.get("/devices/:id", async (req, res) => {
  try {
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, req.params.id));
    if (!device) { res.status(404).json({ error: "Device not found" }); return; }
    res.json({ ...device, createdAt: device.createdAt.toISOString(), updatedAt: device.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "get device error");
    res.status(500).json({ error: "Failed to get device" });
  }
});

router.patch("/devices/:id", async (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  try {
    const [device] = await db.update(devicesTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(devicesTable.id, req.params.id))
      .returning();
    if (!device) { res.status(404).json({ error: "Device not found" }); return; }
    res.json({ ...device, createdAt: device.createdAt.toISOString(), updatedAt: device.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "update device error");
    res.status(500).json({ error: "Failed to update device" });
  }
});

router.delete("/devices/:id", async (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  try {
    await db.delete(devicesTable).where(eq(devicesTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "delete device error");
    res.status(500).json({ error: "Failed to delete device" });
  }
});

router.get("/devices/:id/health", async (req, res) => {
  try {
    const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, req.params.id));
    if (!device) { res.status(404).json({ error: "Device not found" }); return; }

    const cpu = device.cpuUsage ?? Math.random() * 80 + 5;
    const ram = device.ramUsage ?? Math.random() * 70 + 10;
    const score = Math.round(100 - (cpu * 0.3 + ram * 0.2));

    res.json({
      deviceId: device.id,
      score: Math.max(0, Math.min(100, score)),
      cpu,
      ram,
      uptime: device.uptime ?? "99d 12h",
      errors: Math.floor(Math.random() * 5),
      fanStatus: cpu > 80 ? "warning" : "ok",
      powerStatus: "ok",
      temperature: Math.round(35 + Math.random() * 30),
    });
  } catch (err) {
    req.log.error({ err }, "device health error");
    res.status(500).json({ error: "Failed to get device health" });
  }
});

export default router;
