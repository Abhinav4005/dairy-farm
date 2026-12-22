import express from "express";
import tenantRoutes from "../tenant/tenant.route.js";
import authRoutes from "../auth/auth.route.js";

const router = express.Router();

router.use("/tenant", tenantRoutes);

router.use("/auth", authRoutes);

export default router;