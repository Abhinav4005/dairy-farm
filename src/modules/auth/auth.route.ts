import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { authSchema, loginSchema } from "./auth.schema.js";
import { createAuthController, loginController } from "./auth.controller.js";

const router = express.Router();

router.post("/", validate(authSchema), createAuthController);

router.post("/login", validate(loginSchema), loginController);

export default router;