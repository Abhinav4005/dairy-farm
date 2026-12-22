import type { Request, Response } from "express";
import { HTTP_STATUS } from "../../constant/http-status.js";
import { MESSAGES } from "../../constant/message.js";
import { createTenent } from "./tenant.service.js";
import type { createTenantInput } from "./tenant.schema.js";
import { sendResponse } from "../../utils/api.response.js";

export const createTenantController = async (_req: Request, res: Response): Promise<void> => {
    const validated = res.locals.validated as createTenantInput;
    const { name, slug } = validated.body;
    console.log(validated);

    console.log("name: ",name," slug: ", slug)

    if (!name || !slug) {
        res.status(HTTP_STATUS.NOT_FOUND).json({
            message: `${MESSAGES.TENANT.MISSING_FIELD}`
        });
    }

    const tenant = await createTenent({
        name,
        slug
    });

    sendResponse(res, HTTP_STATUS.CREATED, {
        success: true,
        message: MESSAGES.TENANT.CREATED,
        data: tenant
    })
}