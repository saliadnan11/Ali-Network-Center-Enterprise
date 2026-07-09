import { Router } from "express";
import { db } from "@workspace/db";
import { securityEventsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/security/score", async (req, res) => {
  try {
    res.json({
      score: 87,
      maxScore: 100,
      grade: "B+",
      issues: [
        { id: "1", title: "Missing MFA on 3 admin accounts", severity: "critical", impact: 8, category: "Authentication", deviceCount: 3 },
        { id: "2", title: "Telnet enabled on 2 devices", severity: "high", impact: 5, category: "Protocol Security", deviceCount: 2 },
        { id: "3", title: "Outdated firmware on 5 switches", severity: "medium", impact: 3, category: "Firmware", deviceCount: 5 },
        { id: "4", title: "Expired SSL certificate detected", severity: "high", impact: 4, category: "Certificates", deviceCount: 1 },
        { id: "5", title: "Open ports 23, 8080 detected", severity: "medium", impact: 2, category: "Port Security", deviceCount: null },
      ],
      lastUpdated: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "security score error");
    res.status(500).json({ error: "Failed to get security score" });
  }
});

router.get("/security/events", async (req, res) => {
  try {
    const { severity, limit } = req.query as Record<string, string | undefined>;
    const lim = parseInt(limit ?? "50", 10);
    let results = await db.select().from(securityEventsTable).orderBy(sql`${securityEventsTable.timestamp} DESC`).limit(lim);
    if (severity) results = results.filter(e => e.severity === severity);
    res.json(results.map(e => ({ ...e, timestamp: e.timestamp.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "security events error");
    res.status(500).json({ error: "Failed to list security events" });
  }
});

export default router;
