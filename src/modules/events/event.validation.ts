import { z } from "zod";
import { requiredNumber, requiredString } from "@/utils/validation";

export const createEventSchema = z.object({
   title: requiredString("Title"),
   description: requiredString("Description"),
   category: requiredString("Category"),
   date: z.iso.datetime({
      error: (issue) => (issue.input === undefined ? "Date is required" : "Invalid date format"),
   }),
   location: requiredString("Location"),
   total_seats: requiredNumber("Total seats")
      .int("Total seats must be an integer")
      .positive("Total seats must be positive"),
   price: requiredNumber("Price").nonnegative("Price cannot be negative"),
});

export const updateEventSchema = z
   .object({
      title: z.string().min(1).optional(),
      description: z.string().min(1).optional(),
      category: z.string().min(1).optional(),
      date: z.iso.datetime().optional(),
      location: z.string().min(1).optional(),
      total_seats: z.number().int().positive().optional(),
      price: z.number().nonnegative().optional(),
   })
   .strict()
   .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required.",
   });
