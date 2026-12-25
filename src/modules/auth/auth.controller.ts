import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/async-handler.js";
import type { AuthInput, LoginInput } from "./auth.schema.js";
import { authService, loginService, logoutServie, refreshService } from "./auth.service.js";
import { HTTP_STATUS } from "../../constant/http-status.js";
import { MESSAGES } from "../../constant/message.js";
import { sendResponse } from "../../utils/api.response.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/app-error.js";


export const createAuthController = asyncHandler(
    async (_req: Request, res: Response): Promise<void> => {
        const validated = res.locals.validated as AuthInput;

        const user = await authService(validated);

        sendResponse(res, HTTP_STATUS.CREATED, {
            success: true,
            message: MESSAGES.AUTH.CREATED,
            data: user
        })
    }
)

export const loginController = asyncHandler(
    async(_req: Request, res: Response): Promise<void> => {
        const validated = res.locals.validated as LoginInput;

        const result = await loginService(validated);

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth"
        });

        sendResponse(res, HTTP_STATUS.CREATED, {
            success: true,
            message: MESSAGES.AUTH.LOGIN_SUCCESS,
            data: {
                user: result.user,
                accessToken: result.accessToken,
            },
        })
    }
)

export const refreshController = asyncHandler(
    async(req: Request, res: Response): Promise<void> => {
        const refreshToken = req?.cookies.refreshToken;

        if(!refreshToken || typeof refreshToken !== "string") {
            throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
        }

        const result = await refreshService(refreshToken);

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth"
        })

        sendResponse(res, HTTP_STATUS.OK, {
            success: true,
            message: MESSAGES.AUTH.LOGIN_SUCCESS,
            data: {
                user: result.user,
                accessToken: result.accessToken,
            }
        })
    }
)

export const logoutController = asyncHandler(
    async(req: Request, res: Response): Promise<void> => {
        const refreshToken = req?.cookies.refreshToken;

        if(!refreshToken || typeof refreshToken !== "string"){
            throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
        }

        await logoutServie(refreshToken);

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/v1/auth"
        });

        sendResponse(res, HTTP_STATUS.OK, {
            success: true,
            message: MESSAGES.AUTH.LOGOUT_SUCCESS,
        })
    }
)