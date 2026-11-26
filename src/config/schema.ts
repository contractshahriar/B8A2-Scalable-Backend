import { z } from "zod";

export const envSchema = z.object({
   NODE_ENV: z.enum(["development", "production"]).default("development"),
   PORT: z.coerce.number().int().positive().default(5713),
   CLIENT_URL: z
      .string()
      .optional()
      .transform((value) => (value ? value.split(",").map((url) => url.trim()) : []))
      .pipe(z.array(z.url())),

   DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
});
