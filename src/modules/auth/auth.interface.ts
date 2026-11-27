import type { z } from "zod";
import type { loginSchema, signupSchema } from "@/modules/auth/auth.validation";

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export interface AuthUser {
   id: number;
   name: string;
   email: string;
   role: "attendee" | "organizer";
   created_at: string;
   updated_at: string;
}
export interface AuthRecord extends AuthUser {
   password: string;
}
