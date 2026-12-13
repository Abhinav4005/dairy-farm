import { prisma } from "../../config/database.js";

export const getLiveness = () => {
    return {
        status: "ok" as const,
        timeStamp: new Date().toISOString(),
        uptime: process.uptime(),
    };
}

export const getReadiness = async() => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        return {
            status: "ok" as const,
            database: "connected" as const,
            timeStamp: new Date().toISOString(),
            uptime: process.uptime(),
        };
    } catch {
        return {
            status: "error" as const,
            database: "disconnected" as const,
            timeStamp: new Date().toISOString(),
            uptime: process.uptime(),
        }
    }
}