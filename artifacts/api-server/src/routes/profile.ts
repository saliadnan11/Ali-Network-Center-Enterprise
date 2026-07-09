import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/profile", async (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user.id));
    res.json({
      id: req.user.id,
      email: req.user.email,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      profileImageUrl: req.user.profileImageUrl,
      role: user?.role ?? "viewer",
      aboutMe: user?.aboutMe ?? null,
      skills: user?.skills ? (Array.isArray(user.skills) ? user.skills : JSON.parse(user.skills as string)) : [],
      phone: user?.phone ?? null,
      department: user?.department ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "get profile error");
    res.status(500).json({ error: "Failed to get profile" });
  }
});

router.patch("/profile", async (req, res) => {
  if (!req.isAuthenticated()) { res.status(401).json({ error: "Unauthorized" }); return; }
  try {
    const { firstName, lastName, aboutMe, skills, phone, department } = req.body;
    const [user] = await db.update(usersTable).set({
      firstName: firstName ?? req.user.firstName,
      lastName: lastName ?? req.user.lastName,
      aboutMe,
      skills: skills ? JSON.stringify(skills) : undefined,
      phone,
      department,
    }).where(eq(usersTable.id, req.user.id)).returning();

    res.json({
      id: req.user.id,
      email: req.user.email,
      firstName: user?.firstName ?? req.user.firstName,
      lastName: user?.lastName ?? req.user.lastName,
      profileImageUrl: req.user.profileImageUrl,
      role: user?.role ?? "viewer",
      aboutMe: user?.aboutMe ?? null,
      skills: user?.skills ? (Array.isArray(user.skills) ? user.skills : JSON.parse(user.skills as string)) : [],
      phone: user?.phone ?? null,
      department: user?.department ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "update profile error");
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;
