import { Router } from "express";
import { db } from "@workspace/db";
import { subnetsTable, ipAddressesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/ipam/subnets", async (req, res) => {
  try {
    const results = await db.select().from(subnetsTable).orderBy(sql`${subnetsTable.createdAt} ASC`);
    res.json(results.map(s => ({ ...s, createdAt: s.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "list subnets error");
    res.status(500).json({ error: "Failed to list subnets" });
  }
});

router.post("/ipam/subnets", async (req, res) => {
  try {
    const { cidr } = req.body;
    const parts = cidr?.split("/");
    const prefix = parts?.[1] ? parseInt(parts[1], 10) : 24;
    const total = Math.pow(2, 32 - prefix) - 2;
    const [subnet] = await db.insert(subnetsTable).values({ ...req.body, totalCount: total, usedCount: 0 }).returning();
    res.status(201).json({ ...subnet, createdAt: subnet.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "create subnet error");
    res.status(500).json({ error: "Failed to create subnet" });
  }
});

router.patch("/ipam/subnets/:id", async (req, res) => {
  try {
    const [subnet] = await db.update(subnetsTable).set(req.body).where(eq(subnetsTable.id, req.params.id)).returning();
    if (!subnet) { res.status(404).json({ error: "Subnet not found" }); return; }
    res.json({ ...subnet, createdAt: subnet.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "update subnet error");
    res.status(500).json({ error: "Failed to update subnet" });
  }
});

router.delete("/ipam/subnets/:id", async (req, res) => {
  try {
    await db.delete(subnetsTable).where(eq(subnetsTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "delete subnet error");
    res.status(500).json({ error: "Failed to delete subnet" });
  }
});

router.get("/ipam/ip-addresses", async (req, res) => {
  try {
    const { subnetId, status } = req.query as Record<string, string | undefined>;
    let results = await db.select().from(ipAddressesTable).orderBy(sql`${ipAddressesTable.createdAt} ASC`);
    if (subnetId) results = results.filter(ip => ip.subnetId === subnetId);
    if (status) results = results.filter(ip => ip.status === status);
    res.json(results.map(ip => ({ ...ip, createdAt: ip.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "list ip addresses error");
    res.status(500).json({ error: "Failed to list IP addresses" });
  }
});

router.post("/ipam/ip-addresses", async (req, res) => {
  try {
    const [ip] = await db.insert(ipAddressesTable).values(req.body).returning();
    res.status(201).json({ ...ip, createdAt: ip.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "create ip address error");
    res.status(500).json({ error: "Failed to create IP address" });
  }
});

router.patch("/ipam/ip-addresses/:id", async (req, res) => {
  try {
    const [ip] = await db.update(ipAddressesTable).set(req.body).where(eq(ipAddressesTable.id, req.params.id)).returning();
    if (!ip) { res.status(404).json({ error: "IP address not found" }); return; }
    res.json({ ...ip, createdAt: ip.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "update ip address error");
    res.status(500).json({ error: "Failed to update IP address" });
  }
});

router.delete("/ipam/ip-addresses/:id", async (req, res) => {
  try {
    await db.delete(ipAddressesTable).where(eq(ipAddressesTable.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "delete ip address error");
    res.status(500).json({ error: "Failed to delete IP address" });
  }
});

export default router;
