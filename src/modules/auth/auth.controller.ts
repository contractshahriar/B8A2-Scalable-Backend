import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { authService } from "@/modules/auth/auth.service";

const signup: RequestHandler = async (req, res) => {
   const newUser = await authService.registerUser(req.body);

   return res.status(StatusCodes.CREATED).json({
      success: true,
      message: "User registered successfully",
      data: newUser,
   });
};

export const authController = {
   signup,
};
