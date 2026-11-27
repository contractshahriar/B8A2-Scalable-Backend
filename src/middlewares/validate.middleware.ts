import type { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import type { ZodType } from "zod";
import AppError from "@/utils/error/app-error";

const validate = (schema: ZodType): RequestHandler => {
   return (req, _, next) => {
      const result = schema.safeParse(req.body);

      if (!result.success) {
         const errors = result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
         }));

         return next(new AppError("Validation Error", StatusCodes.BAD_REQUEST, errors));
      }

      req.body = result.data;
      next();
   };
};

export default validate;
