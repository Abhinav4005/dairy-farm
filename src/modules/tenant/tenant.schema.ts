import {z} from "zod";

export const createTenantSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2).max(100),
        slug: z
            .string()
            .trim()
            .min(3)
            .max(50)
            .regex(
                /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                "Slug must contain lowercase letter, numbers and hypens only",
            )
    }),
    params: z.object({}),
    query: z.object({}),
})

export type createTenantInput = z.infer<typeof createTenantSchema>;