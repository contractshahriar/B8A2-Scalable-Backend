import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { authService } from "@/modules/auth/auth.service";
import { loginSchema, signupSchema } from "@/modules/auth/auth.validation";

const signup: RequestHandler = async (req, res) => {
   const payload = signupSchema.parse(req.body);
   const newUser = await authService.registerUser(payload);

   return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "User registered successfully",
      data: newUser,
   });
};

const login: RequestHandler = async (req, res) => {
   const payload = loginSchema.parse(req.body);
   const result = await authService.loginUser(payload);

   return res.status(StatusCodes.OK).json({
      success: true,
      message: "Login successful",
      data: result,
   });
};

export const authController = {
   signup,
   login,
};
