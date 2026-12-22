import { prisma } from "../../config/database.js";
import { HTTP_STATUS } from "../../constant/http-status.js";
import { MESSAGES } from "../../constant/message.js";
import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../../utils/app-error.js";
import type { createInputTenant } from "./tenant.enum.js";

export const createTenent = async (input: createInputTenant) => {
    try {
        const tenant = await prisma.tenant.create({
            data: {
                name: input.name,
                slug: input.slug,
            },
            select: {
                id: true,
                name: true,
                slug: true,
                status: true,
                timezone: true,
                defaultCurrency: true,
                createdAt: true
            },
        });
        return tenant;
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new AppError(
                MESSAGES.TENANT.ALREADY_EXISTS,
                HTTP_STATUS.CONFLICT,
            );
        }
        throw error;
    }
}