import { z } from "zod";

export const envSchema = z.object({
   NODE_ENV: z.enum(["development", "production"]).default("development"),
   PORT: z.coerce.number().int().positive().default(5713),
   CLIENT_URL: z
      .string()
      .optional()
      .transform((value) => (value ? value.split(",").map((url) => url.trim()) : []))
      .pipe(z.array(z.url())),

   DATABASE_URL: z.string("DATABASE_URL is required").min(1, "DATABASE_URL is required"),

   JWT_SECRET: z
      .string("JWT_SECRET is required")
      .min(32, "JWT_SECRET must be at least 32 characters"),
   JWT_EXPIRES_IN: z.string().default("7d"),
});
