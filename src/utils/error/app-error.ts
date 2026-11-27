import type { FieldError } from "@/types/error";

class AppError extends Error {
   public readonly statusCode: number;
   public readonly errors?: readonly FieldError[];

   constructor(message: string, statusCode = 500, errors?: FieldError[]) {
      super(message);

      this.name = "AppError";
      this.statusCode = statusCode;
      this.errors = errors;

      Error.captureStackTrace?.(this, this.constructor);
   }
}

export default AppError;
