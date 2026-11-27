import type { ErrorRequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import AppError from "@/utils/error/app-error";

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
   // Delegate if the response has already started.
   if (res.headersSent) return next(error);

   // Handle application errors
   if (error instanceof AppError) {
      return res.status(error.statusCode).json({
         success: false,
         message: error.message,
         ...(error.errors?.length && { errors: error.errors }),
      });
   }

   // Log unexpected server errors
   console.error("[UnexpectedError]", {
      method: req.method,
      path: req.originalUrl,
      errorType: error instanceof Error ? error.name : typeof error,
      cause: error instanceof Error ? error.message : "Internal Server Error",
   });

   // Handle unexpected errors
   return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Internal server error",
   });
};
