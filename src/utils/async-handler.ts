import type { RequestHandler } from "express";

type AsyncController = (
    ...args: Parameters<RequestHandler>
) => Promise<void>;

export const asyncHandler = (
    controller: AsyncController
): RequestHandler => {
    return (req, res, next) => {
        Promise.resolve(controller(req, res, next)).catch(next);
    }
}