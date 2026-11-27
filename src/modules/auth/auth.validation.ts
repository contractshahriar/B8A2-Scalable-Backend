import { z } from "zod";

export const signupSchema = z.object({
   name: z.string("Name is required").trim().min(1, "Name is required"),
   email: z
      .string("Email is required")
      .trim()
      .min(1, "Email is required")
      .toLowerCase()
      .pipe(z.email("Invalid email address")),
   password: z.string("Password is required").min(8, "Password must be at least 8 characters"),
   role: z
      .enum(["attendee", "organizer"], "Role must be either attendee or organizer")
      .default("attendee"),
});

export const loginSchema = z.object({
   email: z
      .string("Email is required")
      .trim()
      .min(1, "Email is required")
      .toLowerCase()
      .pipe(z.email("Invalid email address")),
   password: z.string("Password is required").min(8, "Password must be at least 8 characters"),
});
