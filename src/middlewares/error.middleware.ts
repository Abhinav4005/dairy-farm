import type { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

export const errorMiddleware: ErrorRequestHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    const message = error instanceof Error ? error.message : "Internal server error";

    const statusCode = error instanceof AppError ? error.statusCode : 500;

    const response: {
        success: false;
        message: string;
        details?: unknown;
    } = {
        success: false,
        message:
            env.NODE_ENV === "production" && statusCode === 500
                ? "Internal server error"
                : message,
    };

    if (error instanceof AppError && error.details !== undefined) {
        response.details = error.details;
    }

    res.status(statusCode).json(response);

}