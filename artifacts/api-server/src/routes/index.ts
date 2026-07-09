import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import devicesRouter from "./devices";
import alertsRouter from "./alerts";
import auditLogsRouter from "./auditLogs";
import securityRouter from "./security";
import ipamRouter from "./ipam";
import ticketsRouter from "./tickets";
import assetsRouter from "./assets";
import sshRouter from "./ssh";
import usersRouter from "./users";
import profileRouter from "./profile";
import settingsRouter from "./settings";
import reportsRouter from "./reports";

const router: IRouter = Router();

// Public routes — no auth required
router.use(healthRouter);
router.use(authRouter);

// Auth gate: all routes below require a valid session
router.use((req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized", message: "Authentication required" });
    return;
  }
  next();
});

// Protected routes
router.use(dashboardRouter);
router.use(devicesRouter);
router.use(alertsRouter);
router.use(auditLogsRouter);
router.use(securityRouter);
router.use(ipamRouter);
router.use(ticketsRouter);
router.use(assetsRouter);
router.use(sshRouter);
router.use(usersRouter);
router.use(profileRouter);
router.use(settingsRouter);
router.use(reportsRouter);

export default router;
