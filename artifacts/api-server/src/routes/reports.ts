import { Router } from "express";
import { db } from "@workspace/db";
import { devicesTable, alertsTable, ticketsTable } from "@workspace/db";
import { count, sql } from "drizzle-orm";

const router = Router();

router.get("/reports/performance", async (req, res) => {
  try {
    const { period = "24h" } = req.query as Record<string, string>;
    const periods: Record<string, { points: number; label: string; intervalMs: number }> = {
      "1h": { points: 12, label: "5min", intervalMs: 5 * 60 * 1000 },
      "24h": { points: 24, label: "1h", intervalMs: 60 * 60 * 1000 },
      "7d": { points: 28, label: "6h", intervalMs: 6 * 60 * 60 * 1000 },
      "30d": { points: 30, label: "1d", intervalMs: 24 * 60 * 60 * 1000 },
      "90d": { points: 45, label: "2d", intervalMs: 2 * 24 * 60 * 60 * 1000 },
    };
    const cfg = periods[period] ?? periods["24h"];
    const now = Date.now();
    const dataPoints = [];
    for (let i = cfg.points - 1; i >= 0; i--) {
      const t = new Date(now - i * cfg.intervalMs);
      const cpuAvg = Math.round((40 + Math.random() * 40) * 10) / 10;
      const ramAvg = Math.round((50 + Math.random() * 30) * 10) / 10;
      dataPoints.push({
        time: t.toISOString().slice(0, 16).replace("T", " "),
        cpuAvg,
        ramAvg,
        networkIn: Math.round(200 + Math.random() * 600),
        networkOut: Math.round(100 + Math.random() * 300),
        alertCount: Math.floor(Math.random() * 5),
      });
    }
    const avgCpu = dataPoints.reduce((s, d) => s + d.cpuAvg, 0) / dataPoints.length;
    const avgRam = dataPoints.reduce((s, d) => s + d.ramAvg, 0) / dataPoints.length;
    const totalTraffic = dataPoints.reduce((s, d) => s + d.networkIn + d.networkOut, 0);
    const totalAlerts = dataPoints.reduce((s, d) => s + d.alertCount, 0);
    res.json({
      period,
      dataPoints,
      summary: {
        avgCpu: Math.round(avgCpu * 10) / 10,
        avgRam: Math.round(avgRam * 10) / 10,
        totalTraffic,
        totalAlerts,
        availability: 99.7,
      },
    });
  } catch (err) {
    req.log.error({ err }, "performance report error");
    res.status(500).json({ error: "Failed to get performance report" });
  }
});

router.get("/reports/summary", async (req, res) => {
  try {
    const [totalDevices] = await db.select({ count: count() }).from(devicesTable);
    const [totalAlerts] = await db.select({ count: count() }).from(alertsTable);
    const [resolvedAlerts] = await db.select({ count: count() }).from(alertsTable).where(sql`${alertsTable.status} = 'resolved'`);
    const [openTickets] = await db.select({ count: count() }).from(ticketsTable).where(sql`${ticketsTable.status} IN ('open', 'in_progress')`);
    const [closedTickets] = await db.select({ count: count() }).from(ticketsTable).where(sql`${ticketsTable.status} IN ('resolved', 'closed')`);

    res.json({
      totalDevices: totalDevices.count,
      totalAlerts: totalAlerts.count,
      resolvedAlerts: resolvedAlerts.count,
      openTickets: openTickets.count,
      closedTickets: closedTickets.count,
      avgHealthScore: 92.4,
      availability: 99.7,
      mttr: 2.3,
    });
  } catch (err) {
    req.log.error({ err }, "report summary error");
    res.status(500).json({ error: "Failed to get report summary" });
  }
});

export default router;
