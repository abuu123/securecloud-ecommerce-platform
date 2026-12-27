import { z } from "zod";

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Enter a valid email address")
    .max(255)
    .transform((value) => value.toLowerCase()),

  password: z.string()
    .min(1, "Password is required")
    .max(72, "Invalid credentials")
}).strict();

export type LoginInput = z.infer<typeof loginSchema>;