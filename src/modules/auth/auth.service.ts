import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "@/config";
import type { LoginInput, SignupInput } from "@/modules/auth/auth.interface";
import { authRepository } from "@/modules/auth/auth.repository";
import AppError from "@/utils/error/app-error";
import type { AuthUser } from "./auth.interface";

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

const loginUser = async (data: LoginInput) => {
   const { email, password } = data;

   // Find user by email
   const userRecord = await authRepository.findUserByEmail(email);
   if (!userRecord) throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);
   const { password: hashedPassword, ...user } = userRecord;

   // Validate password
   const isMatched = await bcrypt.compare(password, hashedPassword);
   if (!isMatched) throw new AppError("Invalid email or password", StatusCodes.UNAUTHORIZED);

   // Generate tokens
   const jwtPayload: JwtPayload = { id: user.id, role: user.role };
   const token = jwt.sign(jwtPayload, config.jwt_secret, {
      expiresIn: config.jwt_expires_in as jwt.SignOptions["expiresIn"],
   });

   return { token, user: user as AuthUser };
};

export const authService = {
   registerUser,
   loginUser,
};
