import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/app-error.js";

export const validate = (schema: ZodType): RequestHandler => {
    return async (req, res, next) => {
        try {
            const result = await schema.safeParseAsync({
                body: req.body,
                params: req.params,
                query: req.query,
            });


            if (!result.success) {
                const errors = result.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                }));

                next(new AppError("Validation failed", 400, true, errors));
                return;
            }

            res.locals.validated = result.data;
            next();
        } catch (error) {
            next(error)
        }
    }
}