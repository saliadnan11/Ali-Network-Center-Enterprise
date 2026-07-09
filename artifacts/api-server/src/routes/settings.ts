import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

async function getOrCreateSettings() {
  const [existing] = await db.select().from(settingsTable);
  if (existing) return existing;
  const [created] = await db.insert(settingsTable).values({}).returning();
  return created;
}

router.get("/settings", async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ ...settings, updatedAt: settings.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "get settings error");
    res.status(500).json({ error: "Failed to get settings" });
  }
});

router.patch("/settings", async (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  try {
    const existing = await getOrCreateSettings();
    const [settings] = await db.update(settingsTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(sql`${settingsTable.id} = ${existing.id}`)
      .returning();
    res.json({ ...settings, updatedAt: settings.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "update settings error");
    res.status(500).json({ error: "Failed to update settings" });
  }
});

export default router;
