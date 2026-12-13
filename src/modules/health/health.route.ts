import express from "express";
import { livenessController, readinessController } from "./health.controller.js";

const router = express.Router();

router.get("/", livenessController);
router.get("/ready", readinessController);

export default router;