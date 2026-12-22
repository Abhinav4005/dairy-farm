import express from "express";
import { createTenantSchema } from "./tenant.schema.js";
import { createTenantController } from "./tenant.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = express.Router();

router.post("/", validate(createTenantSchema), createTenantController);

export default router;