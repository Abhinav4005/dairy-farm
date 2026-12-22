import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { env } from "../config/env.js";
import { randomBytes } from "node:crypto";


console.log("access secret", env?.JWT_ACCESS_SECRET);
const accessSecret = new TextEncoder().encode(
    env.JWT_ACCESS_SECRET
)

console.log("accessSecret", accessSecret);

const refreshSecret = new TextEncoder().encode(
    env.JWT_REFRESH_SECRET
);

export const generateAccessToken = async (userId: string) => {
    console.log("userId token: ", userId);
    return new SignJWT({
        type: "access",
    })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime("15m")
        .sign(accessSecret);
};

export const generateRefreshToken = async (userId: string) => {
    return new SignJWT({
        type: "refresh"
    })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(userId)
        .setJti(randomBytes(32).toString("hex"))
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(refreshSecret)
}

export const verifyAccessToken = async (
    token: string
): Promise<JWTPayload> => {
    const { payload } = await jwtVerify(token, accessSecret, {
        algorithms: ["HS256"]
    });

    if (payload.type !== "access" || !payload.sub) {
        throw new Error("Invalid access token");
    }

    return payload;
}

export const verifyRefreshToken = async (
    token: string,
): Promise<JWTPayload> => {
    const { payload } = await jwtVerify(token, refreshSecret, {
        algorithms: ["HS256"]
    });

    if (payload.type !== "refresh" || !payload.sub) {
        throw new Error("Invalid refresh token");
    }

    return payload;
}