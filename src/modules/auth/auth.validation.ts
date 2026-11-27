import { z } from "zod";
import { requiredString } from "@/utils/validation";

export const signupSchema = z.object({
   name: requiredString("Name"),
   email: requiredString("Email").toLowerCase().pipe(z.email("Invalid email address")),
   password: requiredString("Password").min(8, "Password must be at least 8 characters"),
   role: z
      .enum(["attendee", "organizer"], "Role must be either attendee or organizer")
      .default("attendee"),
});

export const loginSchema = z.object({
   email: requiredString("Email").toLowerCase().pipe(z.email("Invalid email address")),
   password: z.string("Password is required").min(8, "Password must be at least 8 characters"),
});
