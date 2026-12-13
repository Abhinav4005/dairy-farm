import type {Request, Response, NextFunction, ErrorRequestHandler} from "express";
import { env } from "../config/env.js";

export const errorMiddleware: ErrorRequestHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    const message = error instanceof Error ? error.message : "Internal server error";

    if(env.NODE_ENV !== "production"){
        console.error(error);
    }

    res.status(500).json({
        success: false,
        message: env.NODE_ENV === "production" ? "Internal server error" : message,
    })
}