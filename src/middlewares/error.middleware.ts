import type { ErrorRequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { ZodError } from "zod";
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

   // Handle malformed JSON
   if (error instanceof SyntaxError && "body" in error) {
      return res.status(StatusCodes.BAD_REQUEST).json({
         success: false,
         statusCode: StatusCodes.BAD_REQUEST,
         message: "Invalid JSON payload",
      });
   }

   // Handle Zod validation errors
   if (error instanceof ZodError) {
      return res.status(StatusCodes.BAD_REQUEST).json({
         success: false,
         message: "Validation Error",
         errors: error.issues.map(({ path, message }) => ({
            field: path.join("."),
            message,
         })),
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
