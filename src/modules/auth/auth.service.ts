import bcrypt from "bcryptjs";
import { prisma } from "../../config/database.js";
import { HTTP_STATUS } from "../../constant/http-status.js";
import { MESSAGES } from "../../constant/message.js";
import { AppError } from "../../utils/app-error.js";
import type { AuthInput, LoginInput } from "./auth.schema.js";
import { UserStatus } from "../../generated/prisma/enums.js";
import { generateAccessToken, generateRefreshToken } from "../../utils/jwt.js";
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

export const loginService = async(input: LoginInput) => {
    const { email, password } = input.body;
    const user = await prisma.user.findUnique({
        where: {
            email: email,
        }
    });
    console.log("user:", user);

    if(!user || !user.password){
        throw new AppError(MESSAGES.AUTH.INVALID_VALUE, HTTP_STATUS.UNAUTHORIZED);
    }

    const isPasswordValid = await bcrypt.compare(password, user?.password);

    if(!isPasswordValid){
        throw new AppError(MESSAGES.AUTH.INVALID_VALUE, HTTP_STATUS.UNAUTHORIZED);
    }

    if(user.status !== UserStatus.ACTIVE){
        throw new AppError(MESSAGES.AUTH.NOT_ACTIVE, HTTP_STATUS.FORBIDDEN);
    }

    const accessToken = await generateAccessToken(user?.id);
    const refreshToken = await generateRefreshToken(user?.id);

    const refreshTokenHash = hashToken(refreshToken);

    await prisma.session.create({
        data: {
            userId: user.id,
            refreshToken:refreshTokenHash,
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