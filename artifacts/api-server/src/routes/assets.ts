import { Router } from "express";
import { db } from "@workspace/db";
import { assetsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/assets", async (req, res) => {
  try {
    const { category, search } = req.query as Record<string, string | undefined>;
    let results = await db.select().from(assetsTable).orderBy(sql`${assetsTable.createdAt} DESC`);
    if (category) results = results.filter(a => a.category === category);
    if (search) {
      results = results.filter(a =>
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
        a.vendor.toLowerCase().includes(search.toLowerCase())
      );
    }
    res.json(results.map(a => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "list assets error");
    res.status(500).json({ error: "Failed to list assets" });
  }
});

router.post("/assets", async (req, res) => {
  try {
    const [asset] = await db.insert(assetsTable).values({ status: "active", ...req.body }).returning();
    res.status(201).json({ ...asset, createdAt: asset.createdAt.toISOString(), updatedAt: asset.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "create asset error");
    res.status(500).json({ error: "Failed to create asset" });
  }
});

router.get("/assets/:id", async (req, res) => {
  try {
    const [asset] = await db.select().from(assetsTable).where(eq(assetsTable.id, req.params.id));
    if (!asset) { res.status(404).json({ error: "Asset not found" }); return; }
    res.json({ ...asset, createdAt: asset.createdAt.toISOString(), updatedAt: asset.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "get asset error");
    res.status(500).json({ error: "Failed to get asset" });
  }
});

router.patch("/assets/:id", async (req, res) => {
  try {
    const [asset] = await db.update(assetsTable).set({ ...req.body, updatedAt: new Date() }).where(eq(assetsTable.id, req.params.id)).returning();
    if (!asset) { res.status(404).json({ error: "Asset not found" }); return; }
    res.json({ ...asset, createdAt: asset.createdAt.toISOString(), updatedAt: asset.updatedAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "update asset error");
    res.status(500).json({ error: "Failed to update asset" });
  }
});

router.delete("/assets/:id", async (req, res) => {
  try {
    await db.delete(assetsTable).where(eq(assetsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "delete asset error");
    res.status(500).json({ error: "Failed to delete asset" });
  }
});

export default router;
