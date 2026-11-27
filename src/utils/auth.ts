import type { Request } from "express";
import { StatusCodes } from "http-status-codes";

import AppError from "@/utils/error/app-error";

export const getAuthenticatedUser = (req: Request) => {
   if (!req.user) {
      throw new AppError("Authentication required", StatusCodes.UNAUTHORIZED);
   }

   return req.user;
};
