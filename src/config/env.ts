import "dotenv/config";
import { z} from "zod";

const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
    PORT: z.coerce.number().int().positive().default(8000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    CLIENT_URL: z.url().default("http://localhost:3000"),
});

const parseEnv = envSchema.safeParse(process.env);

if(!parseEnv.success){
    console.error("Invalid environment configuration");
    console.error(z.prettifyError(parseEnv.error));
    process.exit(1);
}

export const env = parseEnv.data;