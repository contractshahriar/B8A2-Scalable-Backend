import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import jwt, { type JwtPayload as JwtBasePayload } from "jsonwebtoken";
import config from "@/config";
import { authRepository } from "@/modules/auth/auth.repository";
import AppError from "@/utils/error/app-error";

export interface JwtPayload extends JwtBasePayload {
   id: number;
   role: UserRole;
}

export const authorize = (...roles: UserRole[]): RequestHandler => {
   return async (req, _res, next) => {
      // Check if request contains authorization header
      const authHeader = req.headers.authorization;
      if (!authHeader) {
         throw new AppError("Authentication required", StatusCodes.UNAUTHORIZED);
      }

      // Check if authorization header contains access token
      const token = authHeader.trim().replace(/^Bearer\s+/i, "");
      if (!token || /\s/.test(token)) {
         throw new AppError("Authentication required", StatusCodes.UNAUTHORIZED);
      }

      // Decode token and validate payload
      let decoded: string | JwtBasePayload;
      try {
         decoded = jwt.verify(token, config.jwt_secret);
      } catch {
         throw new AppError("Invalid or expired access token", StatusCodes.UNAUTHORIZED);
      }

      if (
         typeof decoded === "string" ||
         typeof decoded.id !== "number" ||
         !["attendee", "organizer"].includes(decoded.role as string)
      ) {
         throw new AppError("Invalid or expired access token", StatusCodes.UNAUTHORIZED);
      }

      // Check if the user is registered
      const userRole = await authRepository.getRoleById(decoded.id);
      if (!userRole) {
         throw new AppError("Invalid or expired access token", StatusCodes.UNAUTHORIZED);
      }

      // Check whether the user has the required role.
      if (!roles.includes(userRole)) {
         throw new AppError("Insufficient permissions", StatusCodes.FORBIDDEN);
      }

      req.user = { id: decoded.id, role: userRole };

      next();
   };
};
