import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { authSchema, loginSchema } from "./auth.schema.js";
import { createAuthController, loginController, logoutController, refreshController } from "./auth.controller.js";

const router = express.Router();

router.post("/", validate(authSchema), createAuthController);

router.post("/login", validate(loginSchema), loginController);

router.post("/refresh", refreshController);

router.post("/logout", logoutController);

export default router;