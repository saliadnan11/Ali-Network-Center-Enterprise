import { Router } from "express";
import { db } from "@workspace/db";
import { devicesTable, alertsTable, auditLogsTable, ticketsTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  try {
    const [devicesOnline] = await db.select({ count: count() }).from(devicesTable).where(eq(devicesTable.status, "online"));
    const [devicesOffline] = await db.select({ count: count() }).from(devicesTable).where(eq(devicesTable.status, "offline"));
    const [devicesWarning] = await db.select({ count: count() }).from(devicesTable).where(eq(devicesTable.status, "warning"));
    const [activeAlerts] = await db.select({ count: count() }).from(alertsTable).where(eq(alertsTable.status, "active"));
    const [criticalAlerts] = await db.select({ count: count() }).from(alertsTable)
      .where(sql`${alertsTable.status} = 'active' AND ${alertsTable.severity} = 'critical'`);
    const [openTickets] = await db.select({ count: count() }).from(ticketsTable)
      .where(sql`${ticketsTable.status} IN ('open', 'in_progress')`);

    const devices = await db.select({ cpu: devicesTable.cpuUsage, ram: devicesTable.ramUsage }).from(devicesTable);
    const cpuUsage = devices.length > 0
      ? devices.reduce((acc, d) => acc + (d.cpu ?? 0), 0) / devices.length
      : 0;
    const ramUsage = devices.length > 0
      ? devices.reduce((acc, d) => acc + (d.ram ?? 0), 0) / devices.length
      : 0;

    res.json({
      devicesOnline: devicesOnline.count,
      devicesOffline: devicesOffline.count,
      devicesWarning: devicesWarning.count,
      activeAlerts: activeAlerts.count,
      criticalAlerts: criticalAlerts.count,
      cpuUsage: Math.round(cpuUsage * 10) / 10,
      ramUsage: Math.round(ramUsage * 10) / 10,
      networkIn: Math.round(Math.random() * 800 + 200),
      networkOut: Math.round(Math.random() * 400 + 100),
      securityScore: 87,
      healthScore: 92.4,
      activeUsers: 12,
      openTickets: openTickets.count,
    });
  } catch (err) {
    req.log.error({ err }, "dashboard stats error");
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
});

router.get("/dashboard/activity", async (req, res) => {
  try {
    const logs = await db.select().from(auditLogsTable).orderBy(sql`${auditLogsTable.createdAt} DESC`).limit(20);
    const alerts = await db.select().from(alertsTable).orderBy(sql`${alertsTable.createdAt} DESC`).limit(10);

    const items = [
      ...logs.map(l => ({
        id: l.id,
        type: "audit",
        message: `${l.action}${l.resourceType ? ` on ${l.resourceType}` : ""}`,
        createdAt: l.createdAt.toISOString(),
        severity: "info" as const,
        deviceName: null,
        userName: l.userName ?? l.userEmail,
      })),
      ...alerts.map(a => ({
        id: a.id,
        type: "alert",
        message: a.title,
        createdAt: a.createdAt.toISOString(),
        severity: (a.severity === "critical" ? "critical" : a.severity === "high" ? "warning" : "info") as "info" | "warning" | "critical" | "success",
        deviceName: a.deviceName ?? null,
        userName: null,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 20);

    res.json(items);
  } catch (err) {
    req.log.error({ err }, "dashboard activity error");
    res.status(500).json({ error: "Failed to fetch activity" });
  }
});

router.get("/dashboard/traffic", async (req, res) => {
  try {
    const points = [];
    const now = Date.now();
    for (let i = 23; i >= 0; i--) {
      const t = new Date(now - i * 3600 * 1000);
      points.push({
        time: t.toISOString().slice(11, 16),
        inbound: Math.round(Math.random() * 600 + 200),
        outbound: Math.round(Math.random() * 300 + 100),
      });
    }
    res.json(points);
  } catch (err) {
    req.log.error({ err }, "dashboard traffic error");
    res.status(500).json({ error: "Failed to fetch traffic" });
  }
});

export default router;
