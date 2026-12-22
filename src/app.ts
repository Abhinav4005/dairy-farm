import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import healthRoutes from "./modules/health/health.route.js";
import indexRoute from "./modules/route/index.route.js";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true
}))

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({ extended: true, limit: "1mb"}));

app.use(cookieParser());

app.use("/health", healthRoutes);

app.use("/api/v1", indexRoute);

app.use(notFoundMiddleware);

app.use(errorMiddleware);

export default app;