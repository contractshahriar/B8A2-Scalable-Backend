import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import config from "@/config";
import type { SignupInput } from "@/modules/auth/auth.interface";
import { authRepository } from "@/modules/auth/auth.repository";
import AppError from "@/utils/error/app-error";

const registerUser = async (data: SignupInput) => {
   // Check if the user is already registered
   const existingUser = await authRepository.findUserByEmail(data.email);
   if (existingUser) throw new AppError("Email already registered", StatusCodes.CONFLICT);

   // Create user with the hashed password
   const hashedPassword = await bcrypt.hash(data.password, config.salt_rounds);
   const newUser = await authRepository.createUser({ ...data, password: hashedPassword });
   if (!newUser) throw new Error("Failed to create user");
   return newUser;
};

export const authService = {
   registerUser,
};
