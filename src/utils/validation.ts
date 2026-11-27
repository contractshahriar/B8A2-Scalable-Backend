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

export const idSchema = (label: string) =>
   z.preprocess(
      (value, ctx) => {
         if (value === undefined) {
            ctx.addIssue({ code: "custom", message: `${label} ID is required.` });
            return z.NEVER;
         }

         return value;
      },
      z.coerce
         .number({ error: `Invalid ${label} ID.` })
         .int({ error: `Invalid ${label} ID.` })
         .positive({ error: `Invalid ${label} ID.` }),
   );

export const searchSchema = z
   .string()
   .trim()
   .optional()
   .transform((value) => value || undefined);
