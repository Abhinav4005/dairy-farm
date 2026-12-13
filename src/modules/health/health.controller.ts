import type { Request, Response} from "express";
import { getLiveness, getReadiness } from "./health.service.js";

export const livenessController = (
    _req: Request,
    res: Response
): void => {
    res.status(200).json({
        success: true,
        data: getLiveness(),
    });
}

export const readinessController = async (_req: Request, res: Response): Promise<void> => {
    const result = await getReadiness();

    res.status(result.status === "ok" ? 200 : 503 ).json({
        success: result.status === "ok",
        data: result,
    })
}