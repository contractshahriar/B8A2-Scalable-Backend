import { z } from "zod";

export const requiredString = (field: string) =>
   z
      .string({
         error: (issue) =>
            issue.input === undefined ? `${field} is required` : `${field} must be a string`,
      })
      .min(1, `${field} cannot be empty`);

export const requiredNumber = (field: string) =>
   z.number({
      error: (issue) =>
         issue.input === undefined ? `${field} is required` : `${field} must be a number`,
   });
