import { type RequestHandler } from "express";

/**
 * Middleware that enforces authentication for all routes.
 * Apply AFTER mounting public routes (health, auth bootstrap).
 */
export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized", message: "Authentication required" });
    return;
  }
  next();
};
