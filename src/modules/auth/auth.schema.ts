import z from "zod";

export const authSchema = z.object({
    body: z.object({
        email: z.
            string()
            .trim()
            .email("Invalid email address")
            .transform((value) => value.toLowerCase()),

        fullName: z
            .string()
            .trim()
            .min(2, "Name must contain at least 2 characters")
            .max(50, "Name cannot exceed 50 characters"),

        password: z
            .string()
            .min(8, "Password must be at least 8 characters long")
            .max(72, "Password cannot exceed 72 characters"),
    }),

    params: z.object({}),

    query: z.object({}),
});

export const loginSchema = z.object({
    body: z.object({
        email: z
            .string()
            .trim()
            .email("Invalid email address")
            .transform((value) => value.toLowerCase()),

        password: z
            .string()
            .min(1, "Password is required")
    }),
    params: z.object({}),
    query: z.object({}),
})

export type AuthInput = z.infer<typeof authSchema>;
export type LoginInput = z.infer<typeof loginSchema>;