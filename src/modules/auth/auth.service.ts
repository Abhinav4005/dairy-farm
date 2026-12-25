import bcrypt from "bcryptjs";
import { prisma } from "../../config/database.js";
import { HTTP_STATUS } from "../../constant/http-status.js";
import { MESSAGES } from "../../constant/message.js";
import { AppError } from "../../utils/app-error.js";
import type { AuthInput, LoginInput } from "./auth.schema.js";
import { UserStatus } from "../../generated/prisma/enums.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../../utils/jwt.js";
import { hashToken } from "../../utils/token-hash.js";

export const authService = async (input: AuthInput) => {
    const { email, password, fullName } = input.body;
    const existingUser = await prisma.user.findUnique({
        where: {
            email: email,
        }
    });

    if (existingUser) {
        throw new AppError(MESSAGES.AUTH.ALREADY_EXIST, HTTP_STATUS.CONFLICT);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            fullName: fullName,
            email: email,
            password: hashedPassword,
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            status: true,
            createdAt: true,
        }
    })
    return user
}

export const loginService = async (input: LoginInput) => {
    const { email, password } = input.body;
    const user = await prisma.user.findUnique({
        where: {
            email: email,
        }
    });
    console.log("user:", user);

    if (!user || !user.password) {
        throw new AppError(MESSAGES.AUTH.INVALID_VALUE, HTTP_STATUS.UNAUTHORIZED);
    }

    const isPasswordValid = await bcrypt.compare(password, user?.password);

    if (!isPasswordValid) {
        throw new AppError(MESSAGES.AUTH.INVALID_VALUE, HTTP_STATUS.UNAUTHORIZED);
    }

    if (user.status !== UserStatus.ACTIVE) {
        throw new AppError(MESSAGES.AUTH.NOT_ACTIVE, HTTP_STATUS.FORBIDDEN);
    }

    const accessToken = await generateAccessToken(user?.id);
    const refreshToken = await generateRefreshToken(user?.id);

    const refreshTokenHash = hashToken(refreshToken);

    await prisma.session.create({
        data: {
            userId: user.id,
            refreshToken: refreshTokenHash,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        }
    })

    return {
        user: {
            id: user?.id,
            fullName: user.fullName,
            email: user.email,
            status: user.status,
        },
        accessToken,
        refreshToken,
    }
}

export const refreshService = async (token: string) => {
    let payload;
    try {
        payload = await verifyRefreshToken(token);
    } catch (error) {
        throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
    }

    const userId = payload.sub;

    if (!userId) {
        throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
    }

    const oldHashToken = hashToken(token);
    const now = new Date();

    const session = await prisma.session.findFirst({
        where: {
            userId: userId,
            refreshToken: oldHashToken,
            revokedAt: null,
            expiresAt: {
                gt: now,
            },
        },
        include: {
            user: true,
        }
    });

    if (!session) {
        throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
    }

    if (session.user.status !== UserStatus.ACTIVE) {
        throw new AppError(MESSAGES.AUTH.NOT_ACTIVE, HTTP_STATUS.FORBIDDEN);
    }

    const accessToken = await generateAccessToken(userId);

    const refreshToken = await generateRefreshToken(userId);

    const newTokenHash = hashToken(refreshToken);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const result = await prisma.session.updateMany({
        where: {
            id: session.id,
            refreshToken: oldHashToken,
            revokedAt: null,
            expiresAt: {
                gt: new Date(),
            },
        },
        data: {
            refreshToken: newTokenHash,
            expiresAt,
        },
    });

    if (result.count !== 1) {
        throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
    }

    return {
        user: {
            id: session.userId,
            fullName: session.user.fullName,
            email: session.user.email,
            status: session.user.status
        },
        accessToken,
        refreshToken
    }
}

export const logoutServie = async (token: string) => {
    let payload;
    try {
        payload = await verifyRefreshToken(token);
    } catch (error) {
        throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
    }

    const userId = payload.sub;

    if (!userId) {
        throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
    }

    const oldHashToken = hashToken(token);

    const now = new Date();

    const session = await prisma.session.findFirst({
        where: {
            userId: userId,
            refreshToken: oldHashToken,
        },
        include: {
            user: true,
        }
    });

    if (!session) {
        throw new AppError(MESSAGES.AUTH.INVALID_REFRESH_TOKEN, HTTP_STATUS.UNAUTHORIZED);
    }

    if (session.user.status !== UserStatus.ACTIVE) {
        throw new AppError(MESSAGES.AUTH.NOT_ACTIVE, HTTP_STATUS.FORBIDDEN);
    }

    await prisma.session.updateMany({
        where: {
            id: session.id,
            refreshToken: oldHashToken,
        },
        data:{
            revokedAt: now,
            expiresAt: now,
        }
    })
}