import { prisma } from "./database.js";

async function checkDatabase() {
  try {
    await prisma.$connect();

    const result = await prisma.$queryRaw`
      SELECT current_database() AS database,
             NOW() AS current_time
    `;

    console.log("PostgreSQL connected:", result);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

await checkDatabase();
